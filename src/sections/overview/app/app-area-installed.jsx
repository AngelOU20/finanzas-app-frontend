import { useMemo, useState, useCallback } from 'react';

import Card from '@mui/material/Card';
import { useTheme } from '@mui/material/styles';
import CardHeader from '@mui/material/CardHeader';

import { fNumber, fShortenNumber } from '@/utils/format-number';

import { Chart, useChart, ChartSelect, ChartLegends } from '@/components/chart';

// ----------------------------------------------------------------------

/**
 * Chart de barras apiladas con selector de serie (típicamente "año")
 * en la esquina superior derecha.
 *
 * El default de la serie seleccionada es el **nombre de la primera
 * serie pasada** (antes estaba hardcodeado a `'2023'` que producía
 * un chart vacío cuando se pasaba otro año).
 */
export function AppAreaInstalled({ title, subheader, chart, sx, ...other }) {
  const theme = useTheme();

  const defaultSeriesName = chart.series[0]?.name ?? '';
  const [selectedSeries, setSelectedSeries] = useState(defaultSeriesName);

  const chartColors = chart.colors ?? [
    theme.palette.primary.dark,
    theme.palette.warning.main,
    theme.palette.info.main,
  ];

  const chartOptions = useChart({
    chart: { stacked: true },
    colors: chartColors,
    stroke: { width: 0 },
    xaxis: { categories: chart.categories },
    tooltip: { y: { formatter: (value) => fNumber(value) } },
    plotOptions: { bar: { columnWidth: '40%' } },
    ...chart.options,
  });

  const handleChangeSeries = useCallback((newValue) => {
    setSelectedSeries(newValue);
  }, []);

  const currentSeries = chart.series.find((i) => i.name === selectedSeries);

  // Total de cada legend = suma del array `data` de cada item
  // (antes eran números hardcodeados).
  const legendValues = useMemo(() => {
    if (!currentSeries?.data) return [];
    return currentSeries.data.map((item) => {
      const total = (item.data ?? []).reduce((acc, n) => acc + (Number(n) || 0), 0);
      return fShortenNumber(total);
    });
  }, [currentSeries]);

  return (
    <Card sx={sx} {...other}>
      <CardHeader
        title={title}
        subheader={subheader}
        action={
          chart.series.length > 1 ? (
            <ChartSelect
              options={chart.series.map((item) => item.name)}
              value={selectedSeries}
              onChange={handleChangeSeries}
            />
          ) : null
        }
        sx={{ mb: 3 }}
      />

      <ChartLegends
        colors={chartOptions?.colors}
        labels={currentSeries?.data?.map((item) => item.name) ?? []}
        values={legendValues}
        sx={{ px: 3, gap: 3 }}
      />

      <Chart
        key={selectedSeries}
        type="bar"
        series={currentSeries?.data}
        options={chartOptions}
        slotProps={{ loading: { p: 2.5 } }}
        sx={{
          pl: 1,
          py: 2.5,
          pr: 2.5,
          height: 320,
        }}
      />
    </Card>
  );
}
