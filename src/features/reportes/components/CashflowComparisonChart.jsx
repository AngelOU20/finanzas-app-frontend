import { Box, Card, CardHeader, Stack, Typography } from '@mui/material';
import { useTheme } from '@mui/material/styles';

import { Chart, useChart } from '@/components/chart';

import { formatBalance } from '@/features/cuentas/utils';
import { formatMonthLabel } from '@/features/reportes/utils';
import { fNumber } from '@/utils/format-number';

/**
 * Cashflow del período: barras agrupadas (no apiladas) de Ingresos vs
 * Gastos por mes. Cabezal con dos números grandes (total Ingresos y
 * total Gastos en el período) coloreados según convención.
 *
 * @param {object} props - Props del componente.
 * @param {Array<{ month: string, income: number, expense: number }>} props.cashflow - Buckets mensuales.
 * @param {string} props.currency - ISO 4217.
 * @returns {JSX.Element} Card.
 */
export default function CashflowComparisonChart({ cashflow, currency }) {
  const theme = useTheme();

  const categories = (cashflow ?? []).map((bucket) =>
    formatMonthLabel(bucket.month, true),
  );
  const incomeSeries = (cashflow ?? []).map((bucket) => Math.round(bucket.income));
  const expenseSeries = (cashflow ?? []).map((bucket) => Math.round(bucket.expense));
  const totalIncome = incomeSeries.reduce((acc, n) => acc + n, 0);
  const totalExpense = expenseSeries.reduce((acc, n) => acc + n, 0);

  const chartOptions = useChart({
    // Importante: NO stacked → barras agrupadas (lado a lado por mes)
    chart: { stacked: false, toolbar: { show: false } },
    colors: [theme.palette.success.main, theme.palette.error.main],
    stroke: { width: 2, colors: ['transparent'] },
    xaxis: {
      categories,
      labels: { style: { fontSize: '12px' } },
    },
    yaxis: { labels: { formatter: (value) => fNumber(value) } },
    tooltip: {
      shared: true,
      intersect: false,
      y: { formatter: (value) => formatBalance(value, currency) },
    },
    plotOptions: { bar: { columnWidth: '60%', borderRadius: 4 } },
    grid: { strokeDashArray: 3, padding: { top: 0, right: 16, bottom: 0, left: 8 } },
    legend: { show: false },
  });

  return (
    <Card>
      <CardHeader
        title="Ingresos vs gastos"
        subheader="Comparación mensual del flujo de caja"
      />

      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        sx={{ px: 3, mt: 1, gap: { xs: 1, sm: 4 } }}
      >
        <Stack direction="row" sx={{ alignItems: 'center', gap: 1 }}>
          <Box
            sx={{
              width: 12,
              height: 12,
              borderRadius: '50%',
              bgcolor: 'success.main',
            }}
          />
          <Typography variant="body2" color="text.secondary">
            Ingresos
          </Typography>
          <Typography variant="subtitle2">
            {formatBalance(totalIncome, currency)}
          </Typography>
        </Stack>

        <Stack direction="row" sx={{ alignItems: 'center', gap: 1 }}>
          <Box
            sx={{
              width: 12,
              height: 12,
              borderRadius: '50%',
              bgcolor: 'error.main',
            }}
          />
          <Typography variant="body2" color="text.secondary">
            Gastos
          </Typography>
          <Typography variant="subtitle2">
            {formatBalance(totalExpense, currency)}
          </Typography>
        </Stack>
      </Stack>

      <Box sx={{ px: 1.5, pb: 2.5, pt: 1 }}>
        <Chart
          type="bar"
          series={[
            { name: 'Ingresos', data: incomeSeries },
            { name: 'Gastos', data: expenseSeries },
          ]}
          options={chartOptions}
          sx={{ height: 320 }}
        />
      </Box>
    </Card>
  );
}
