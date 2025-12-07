'use client';
import * as React from 'react';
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
  getMonthlyReclamations,
  getWeeklyReclamations,
  getYearlyReclamations,
  getReclamationsByPeriod,
} from '@/actions/charts/chart-action-1';
import { toast } from 'sonner';

export const description =
  'Un graphique à barres interactif affichant les données de réclamations';

const chartConfig = {
  views: {
    label: 'Réclamations',
  },
  week: {
    label: 'Hebdomadaire',
    color: 'hsl(var(--chart-1))',
  },
  month: {
    label: 'Mensuel',
    color: 'hsl(var(--chart-2))',
  },
  year: {
    label: 'Annuel',
    color: 'hsl(var(--chart-3))',
  },
  period: {
    label: 'Période Personnalisée',
    color: 'hsl(var(--chart-4))',
  },
} satisfies ChartConfig;

const dataKeyMap: { [key: string]: string } = {
  week: 'date',
  month: 'week',
  year: 'month',
  period: 'date',
};

const getTickFormatter = (activeChart: string) => {
  switch (activeChart) {
    case 'week':
      return (value: string) => {
        const date = new Date(value);
        return date.toLocaleDateString('fr-FR', {
          weekday: 'short',
        });
      };
    case 'month':
      return (value: string) => {
        const [startDateStr, endDateStr] = value.split(' - ');
        const startDate = new Date(startDateStr);
        const endDate = new Date(endDateStr);

        if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
          return value; // Return the original value if the date parsing fails
        }

        return `${startDate.toLocaleDateString('fr-FR', {
          month: 'short',
          day: 'numeric',
        })} - ${endDate.toLocaleDateString('fr-FR', {
          month: 'short',
          day: 'numeric',
        })}`;
      };
    case 'year':
      return (value: string) => {
        const date = new Date(value);
        return date.toLocaleDateString('fr-FR', {
          month: 'short',
        });
      };
    default:
      return (value: string) => value;
  }
};

interface ReclamationData {
  week: {
    data: {
      date: string;
      success: number;
      pending: number;
      total: number;
    }[];
    count: {
      success: number;
      pending: number;
      total: number;
    };
  };
  month: {
    data: {
      week: string;
      success: number;
      pending: number;
      total: number;
    }[];
    count: {
      success: number;
      pending: number;
      total: number;
    };
  };
  year: {
    data: {
      month: string;
      success: number;
      pending: number;
      total: number;
    }[];
    count: {
      success: number;
      pending: number;
      total: number;
    };
  };
  period?: {
    data: {
      date: string;
      success: number;
      pending: number;
      total: number;
    }[];
  };
}

export default function ReclamationUserChart1() {
  const [data, setData] = React.useState<ReclamationData>({
    week: { data: [], count: { success: 0, pending: 0, total: 0 } },
    month: { data: [], count: { success: 0, pending: 0, total: 0 } },
    year: { data: [], count: { success: 0, pending: 0, total: 0 } },
  });
  const [isDataLoading, startDataLoading] = React.useTransition();
  const searchParams = useSearchParams();
  const toDay = React.useMemo(
    () =>
      searchParams?.get('to')
        ? new Date(searchParams.get('to') as string)
        : null,
    [searchParams],
  );
  const fromDay = React.useMemo(
    () =>
      searchParams?.get('from')
        ? new Date(searchParams.get('from') as string)
        : null,
    [searchParams],
  );
  const [activeChart, setActiveChart] =
    React.useState<keyof ChartConfig>('week');
  const total = React.useMemo(
    () => ({
      week: data.week.count.total,
      month: data.month.count.total,
      year: data.year.count.total,
    }),
    [data],
  );
  const [periodData, setPeriodData] = React.useState<
    { date: string; success: number; pending: number; total: number }[]
  >([]);
  const [periodTotal, setPeriodTotal] = React.useState(0);
  React.useEffect(() => {
    const fetchData = async () => {
      const [weeklyData, monthlyData, yearlyData] = await Promise.all([
        getWeeklyReclamations(),
        getMonthlyReclamations(),
        getYearlyReclamations(),
      ]);
      const formattedData: ReclamationData = {
        week: weeklyData,
        month: monthlyData,
        year: yearlyData,
      };
      console.log(formattedData);
      setData(formattedData);
    };
    startDataLoading(() => {
      toast.promise(fetchData(), {
        loading: 'Chargement des données de réclamations...',
        success: 'Données de réclamations chargées avec succès!',
        error: 'Échec du chargement des données de réclamations',
      });
    });
  }, []);
  React.useEffect(() => {
    const fetchPeriodData = async () => {
      if (fromDay && toDay) {
        try {
          const periodReclamations = await getReclamationsByPeriod(
            fromDay,
            toDay,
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
    };
    fetchPeriodData();
  }, [fromDay, toDay]);

  return (
    <Card>
      <CardHeader className="flex flex-col items-stretch space-y-0 border-b p-0 sm:flex-row">
        <div className="flex flex-1 flex-col justify-center gap-1 px-6 py-5 sm:py-6">
          <CardTitle>Graphique à Barres des Réclamations</CardTitle>
          <CardDescription>
            Affichage du nombre total de réclamations sur différentes périodes
          </CardDescription>
        </div>
        <div className="flex">
          {['week', 'month', 'year', 'period'].map((key) => {
            const chart = key as keyof ReclamationData;
            return (
              <button
                key={chart}
                data-active={activeChart === chart}
                className="relative z-30 flex flex-1 flex-col justify-center gap-1 border-t px-6 py-4 text-left even:border-l data-[active=true]:bg-muted/50 sm:border-l sm:border-t-0 sm:px-8 sm:py-6"
                onClick={() => setActiveChart(chart)}
              >
                <span className="text-xs text-muted-foreground">
                  {chartConfig[chart].label}
                </span>
                <span className="text-lg font-bold leading-none sm:text-3xl">
                  {chart === 'period'
                    ? periodTotal.toLocaleString()
                    : total[chart]?.toLocaleString()}
                </span>
              </button>
            );
          })}
        </div>
      </CardHeader>
      <CardContent className="px-2 sm:p-6">
        {activeChart === 'period' && <DateRangePicker />}
        <ChartContainer
          config={chartConfig}
          className="aspect-auto h-[250px] w-full"
        >
          <BarChart
            accessibilityLayer
            data={
              activeChart === 'period'
                ? periodData
                : (data?.[activeChart as keyof typeof data]?.data ?? [])
            }
            margin={{
              left: 12,
              right: 12,
            }}
          >
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey={dataKeyMap?.[activeChart]}
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              minTickGap={32}
              tickFormatter={getTickFormatter(activeChart)}
            />
            <YAxis dataKey="total" allowDecimals={false} />
            <Bar
              dataKey="success"
              stackId="a"
              fill="var(--color-week)"
              radius={[0, 0, 4, 4]}
            />
            <Bar
              dataKey="pending"
              stackId="a"
              fill="var(--color-month)"
              radius={[4, 4, 0, 0]}
            />
            <ChartTooltip
              content={
                <ChartTooltipContent
                  hideLabel
                  className="w-[200px]"
                  formatter={(value, name, item, index) => {
                    console.log(value, name, item, index);
                    console.log(dataKeyMap?.[activeChart]);
                    return (
                      <>
                        {index === 0 && (
                          <div className="w-full">
                            {item.payload?.[dataKeyMap?.[activeChart]]}
                          </div>
                        )}
                        <div
                          className="h-2.5 w-2.5 shrink-0 rounded-[2px] bg-[--color-bg]"
                          style={
                            {
                              '--color-bg': `var(--color-${name === 'success' ? 'week' : 'month'})`,
                            } as React.CSSProperties
                          }
                        />
                        {name === 'success' ? 'Traité' : 'En attente'}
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
