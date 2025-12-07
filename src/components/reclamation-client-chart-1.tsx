'use client';
import React, { useMemo, useState, useEffect, useCallback } from 'react';
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from './ui/card';
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from './ui/chart';
import { DateRangePicker } from './date-range-picker';
import { useSearchParams } from 'next/navigation';
import {
  getClientsWithReclamations,
  searchClientMobileNumbers,
} from '@/actions/charts/chart-action-3';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import { Button } from './ui/button';
import { Drawer, DrawerContent, DrawerTrigger } from './ui/drawer';
import { useMediaQuery } from '@/hooks/use-media-query';

export const description = 'Un graphique à barres interactif';

const chartConfig = {
  views: {
    label: 'Réclamations',
  },
  period: {
    label: 'Période',
    color: 'hsl(var(--chart-5))',
  },
  pending: {
    color: 'hsl(var(--chart-1))',
  },
  success: {
    color: 'hsl(var(--chart-2))',
  },
} satisfies ChartConfig;

export default function ReclamationClientChart1() {
  const searchParams = useSearchParams();
  const toDay = useMemo(
    () =>
      searchParams?.get('to')
        ? new Date(searchParams.get('to') as string)
        : null,
    [searchParams],
  );
  const fromDay = useMemo(
    () =>
      searchParams?.get('from')
        ? new Date(searchParams.get('from') as string)
        : null,
    [searchParams],
  );
  const [periodData, setPeriodData] = useState<
    { date: string; success: number; pending: number; total: number }[]
  >([]);
  const [periodTotal, setPeriodTotal] = useState(0);
  const [open, setOpen] = useState(false);
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const [selectedMobileNumber, setSelectedMobileNumber] = useState<string>('');
  const [clientMobileNumbers, setClientMobileNumbers] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  const fetchMobileNumbers = useCallback(async () => {
    try {
      const mobileNumbers = await searchClientMobileNumbers(searchQuery);
      setClientMobileNumbers(mobileNumbers);
    } catch (error) {
      console.error('Échec de la récupération des numéros de mobile:', error);
    }
  }, [searchQuery]);

  useEffect(() => {
    fetchMobileNumbers();
  }, [fetchMobileNumbers, searchQuery]);

  const fetchPeriodData = useCallback(async () => {
    if (fromDay && toDay && selectedMobileNumber) {
      try {
        const periodReclamations = await getClientsWithReclamations(
          fromDay,
          toDay,
          selectedMobileNumber,
        );
        setPeriodData(periodReclamations);
        const total = periodReclamations.reduce(
          (sum, reclamation) => sum + reclamation.total,
          0,
        );
        setPeriodTotal(total);
      } catch (error) {
        console.error(
          'Échec de la récupération des données de la période:',
          error,
        );
      }
    }
  }, [fromDay, toDay, selectedMobileNumber]);

  useEffect(() => {
    fetchPeriodData();
  }, [fetchPeriodData, fromDay, toDay, selectedMobileNumber]);

  return (
    <Card>
      <CardHeader className="flex flex-col items-stretch space-y-0 border-b p-0 sm:flex-row">
        <div className="flex flex-1 flex-col justify-center gap-1 px-6 py-5 sm:py-6">
          <CardTitle>Graphique à Barres - Interactif</CardTitle>
          <CardDescription>
            Affichage du nombre total de visiteurs pour les 3 derniers mois
          </CardDescription>
        </div>
        <div className="flex flex-1 flex-col justify-center gap-1 px-6 py-5 sm:py-6">
          {isDesktop ? (
            <Popover open={open} onOpenChange={setOpen}>
              <PopoverTrigger asChild>
                <Button variant="outline" className="w-[150px] justify-start">
                  {selectedMobileNumber ? (
                    <>{selectedMobileNumber}</>
                  ) : (
                    <>Numéro de Mobile</>
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-[200px] p-0" align="start">
                <Command>
                  <div className="flex flex-row">
                    <CommandInput
                      placeholder="Filtrer le numéro de mobile..."
                      value={searchQuery}
                      onChangeCapture={(
                        e: React.ChangeEvent<HTMLInputElement>,
                      ) => setSearchQuery(e.target.value)}
                    />
                    <Button
                      className="p-3.5"
                      onClick={() => setSelectedMobileNumber('')}
                      disabled={!!searchQuery}
                    >
                      Effacer
                    </Button>
                  </div>
                  <CommandList>
                    <CommandEmpty>Aucun résultat trouvé.</CommandEmpty>
                    <CommandGroup>
                      {clientMobileNumbers.map((mobileNumber, index) => (
                        <CommandItem
                          key={index}
                          value={mobileNumber.toString()}
                          onSelect={(value) => {
                            setSelectedMobileNumber(value);
                            setOpen(false);
                          }}
                        >
                          {mobileNumber}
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
                  {selectedMobileNumber ? (
                    <>{selectedMobileNumber}</>
                  ) : (
                    <>Numéro de Mobile</>
                  )}
                </Button>
              </DrawerTrigger>
              <DrawerContent>
                <div className="mt-4 border-t">
                  <Command>
                    <CommandInput
                      placeholder="Filtrer le numéro de mobile..."
                      value={searchQuery}
                      onChangeCapture={(
                        e: React.ChangeEvent<HTMLInputElement>,
                      ) => setSearchQuery(e.target.value)}
                    />
                    <CommandList>
                      <CommandEmpty>Aucun résultat trouvé.</CommandEmpty>
                      <CommandGroup>
                        {clientMobileNumbers.map((mobileNumber, index) => (
                          <CommandItem
                            key={index}
                            value={mobileNumber.toString()}
                            onSelect={(value) => {
                              setSelectedMobileNumber(value);
                              setOpen(false);
                            }}
                          >
                            {mobileNumber}
                          </CommandItem>
                        ))}
                      </CommandGroup>
                    </CommandList>
                  </Command>
                </div>
              </DrawerContent>
            </Drawer>
          )}
        </div>
        <div className="flex">
          <button
            key={'period'}
            data-active={'period'}
            className="relative z-30 flex flex-1 flex-col justify-center gap-1 border-t px-6 py-4 text-left even:border-l data-[active=true]:bg-muted/50 sm:border-l sm:border-t-0 sm:px-8 sm:py-6"
          >
            <span className="text-xs text-muted-foreground">
              {chartConfig['period'].label}
            </span>
            <span className="text-lg font-bold leading-none sm:text-3xl">
              {periodTotal.toLocaleString()}
            </span>
          </button>
        </div>
      </CardHeader>
      <CardContent className="px-2 sm:p-6">
        <DateRangePicker />
        <ChartContainer
          config={chartConfig}
          className="aspect-auto h-[250px] w-full"
        >
          <BarChart
            accessibilityLayer
            data={periodData}
            margin={{ left: 12, right: 12 }}
          >
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="date"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              minTickGap={32}
              tickFormatter={(value) => value}
            />
            <YAxis dataKey="total" allowDecimals={false} />
            <Bar
              dataKey="success"
              stackId="a"
              fill="var(--color-success)"
              radius={[0, 0, 4, 4]}
            />
            <Bar
              dataKey="pending"
              stackId="a"
              fill="var(--color-pending)"
              radius={[4, 4, 0, 0]}
            />
            <ChartTooltip
              content={
                <ChartTooltipContent
                  hideLabel
                  className="w-[200px]"
                  formatter={(value, name, item, index) => {
                    console.log(value, name, item, index);
                    return (
                      <>
                        {index === 0 && (
                          <div className="w-full">{item.payload?.date}</div>
                        )}
                        <div
                          className="h-2.5 w-2.5 shrink-0 rounded-[2px] bg-[--color-bg]"
                          style={
                            {
                              '--color-bg': `var(--color-${name === 'success' ? 'week' : 'month'})`,
                            } as React.CSSProperties
                          }
                        />
                        {name === 'success' ? 'Traité' : 'Non Traité'}
                        <div className="ml-auto flex items-baseline gap-0.5 font-mono font-medium tabular-nums text-foreground">
                          {value} |{' '}
                          {(
                            ((value as number) * 100) /
                            item.payload.total
                          ).toFixed(2)}
                          %
                        </div>
                        {index === 1 && (
                          <div className="mt-1.5 flex basis-full items-center border-t pt-1.5 text-xs font-medium text-foreground">
                            Total
                            <div className="ml-auto flex items-baseline gap-0.5 font-mono font-medium tabular-nums text-foreground">
                              {item.payload.total}
                            </div>
                          </div>
                        )}
                      </>
                    );
                  }}
                />
              }
              cursor={false}
              defaultIndex={1}
            />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
