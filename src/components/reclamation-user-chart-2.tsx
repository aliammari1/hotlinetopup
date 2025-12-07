'use client';

import * as React from 'react';
import { TrendingUp } from 'lucide-react';
import { Label, Pie, PieChart } from 'recharts';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import { Button } from './ui/button';
import { Drawer, DrawerContent, DrawerTrigger } from './ui/drawer';
import { useMediaQuery } from '@/hooks/use-media-query';
import {
  getSuccessfulReclamations,
  getUsersWithReclamations,
} from '@/actions/charts/chart-action-2';
import { validateRequest } from '@/actions/auth-action';

const chartConfig = {
  reclamations: {
    label: 'reclamations',
  },
  ok: {
    label: 'Reclamations Traites',
    color: 'hsl(var(--chart-1))',
  },
  nok: {
    label: 'Reclamations non Traites',
    color: 'hsl(var(--chart-2))',
  },
} satisfies ChartConfig;

export default function ReclamationUserChart2() {
  const [data, setData] = React.useState({
    okReclamations: 0,
    totalReclamations: 0,
  });
  const [initialData, setInitialData] = React.useState({
    okReclamations: 0,
    totalReclamations: 0,
  });
  const [usersData, setUsersData] = React.useState<
    {
      id: number;
      email: string;
      totalReclamations: number;
      okReclamations: number;
    }[]
  >([]);
  const [open, setOpen] = React.useState(false);
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const [selectedEmail, setSelectedEmail] = React.useState<string | null>(null);

  React.useEffect(() => {
    (async () => {
      const { user } = await validateRequest();
      const successfulReclamations = await getSuccessfulReclamations();
      if (user && user.isAdmin) setData(successfulReclamations);
      const users = await getUsersWithReclamations();
      setUsersData(users);
      if (user && user.isAdmin) setInitialData(successfulReclamations);
      if (user && !user.isAdmin) {
        const foundUser = usersData.find((userD) => userD.email === user.email);
        if (foundUser)
          setData({
            okReclamations: foundUser.okReclamations,
            totalReclamations: foundUser.totalReclamations,
          });
      }
    })();
  }, []);

  React.useEffect(() => {
    (async () => {
      const user = usersData.find((user) => user.email === selectedEmail);
      if (user)
        setData({
          okReclamations: user.okReclamations,
          totalReclamations: user.totalReclamations,
        });
      if (!selectedEmail) setData(initialData);
    })();
  }, [selectedEmail]);

  const chartData = [
    {
      name: 'reclamations traites',
      total: data.okReclamations,
      fill: 'var(--color-ok)',
    },
    {
      name: 'reclamations non traites',
      total: data.totalReclamations - data.okReclamations,
      fill: 'var(--color-nok)',
    },
  ];
  return (
    <Card className="flex flex-col">
      <CardHeader className="items-center pb-0">
        {isDesktop ? (
          <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
              <Button variant="outline" className="w-[150px] justify-start">
                {selectedEmail ? <>{selectedEmail}</> : <>Email</>}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-[200px] p-0" align="start">
              <Command>
                <div className="flex flex-row">
                  <CommandInput placeholder="Filter Email..." />
                  <Button
                    className="p-3.5"
                    onClick={() => setSelectedEmail(null)}
                  >
                    Clear
                  </Button>
                </div>
                <CommandList>
                  <CommandEmpty>No results found.</CommandEmpty>
                  <CommandGroup>
                    {usersData.map((user) => (
                      <CommandItem
                        key={user.id}
                        value={user.email}
                        onSelect={(value) => {
                          setSelectedEmail(
                            usersData.find((user) => user.email === value)
                              ?.email || null,
                          );
                          setOpen(false);
                        }}
                      >
                        {user.email}
                      </CommandItem>
                    ))}
                  </CommandGroup>
                </CommandList>
              </Command>
            </PopoverContent>
          </Popover>
        ) : (
          <Drawer open={open} onOpenChange={setOpen}>
            <DrawerTrigger asChild>
              <Button variant="outline" className="w-[150px] justify-start">
                {selectedEmail ? <>{selectedEmail}</> : <>Email</>}
              </Button>
            </DrawerTrigger>
            <DrawerContent>
              <div className="mt-4 border-t">
                <Command>
                  <CommandInput placeholder="Filter Email..." />
                  <CommandList>
                    <CommandEmpty>No results found.</CommandEmpty>
                    <CommandGroup>
                      {usersData.map((user) => (
                        <CommandItem
                          key={user.id}
                          value={user.email}
                          onSelect={(value) => {
                            setSelectedEmail(
                              usersData.find((user) => user.email === value)
                                ?.email || null,
                            );
                            setOpen(false);
                          }}
                        >
                          {user.email}
                        </CommandItem>
                      ))}
                    </CommandGroup>
                  </CommandList>
                </Command>
              </div>
            </DrawerContent>
          </Drawer>
        )}
        <CardTitle>Pie Chart - Donut with Text</CardTitle>
        <CardDescription>January - June 2024</CardDescription>
      </CardHeader>
      <CardContent className="flex-1 pb-0">
        <ChartContainer
          config={chartConfig}
          className="mx-auto aspect-square max-h-[250px]"
        >
          <PieChart>
            <ChartTooltip
              cursor={false}
              content={<ChartTooltipContent hideLabel />}
            />
            <Pie
              data={chartData}
              dataKey="total"
              nameKey="name"
              innerRadius={60}
              strokeWidth={5}
            >
              <Label
                content={({ viewBox }) => {
                  if (viewBox && 'cx' in viewBox && 'cy' in viewBox) {
                    return (
                      <text
                        x={viewBox.cx}
                        y={viewBox.cy}
                        textAnchor="middle"
                        dominantBaseline="middle"
                      >
                        <tspan
                          x={viewBox.cx}
                          y={viewBox.cy}
                          className="fill-foreground text-3xl font-bold"
                        >
                          {data.totalReclamations.toLocaleString()}
                        </tspan>
                        <tspan
                          x={viewBox.cx}
                          y={(viewBox.cy || 0) + 24}
                          className="fill-muted-foreground"
                        >
                          Reclamations
                        </tspan>
                      </text>
                    );
                  }
                }}
              />
            </Pie>
          </PieChart>
        </ChartContainer>
      </CardContent>
      <CardFooter className="flex-col gap-2 text-sm">
        <div className="flex items-center gap-2 font-medium leading-none">
          Trending up by 5.2% this month <TrendingUp className="h-4 w-4" />
        </div>
        <div className="leading-none text-muted-foreground">
          Showing total visitors for the last 6 months
        </div>
      </CardFooter>
    </Card>
  );
}
