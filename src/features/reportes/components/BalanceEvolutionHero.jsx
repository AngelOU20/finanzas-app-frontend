import { Box, Card, CardHeader, Stack, Typography } from '@mui/material';
import { useTheme } from '@mui/material/styles';

import { Chart, useChart } from '@/components/chart';
import { Iconify } from '@/components/iconify';

import { formatBalance } from '@/features/cuentas/utils';
import { formatMonthLabel } from '@/features/reportes/utils';
import { fNumber } from '@/utils/format-number';

/**
 * Hero card de Reportes: patrimonio neto actual grande + chip de cambio
 * porcentual desde el inicio del rango + área chart suave de evolución
 * mensual.
 *
 * @param {object} props - Props del componente.
 * @param {number} props.totalBalance - Patrimonio neto actual.
 * @param {string} props.currency - ISO 4217.
 * @param {number} props.balanceChange - % de cambio vs inicio del rango.
 * @param {Array<{ month: string, balance: number }>} props.evolution - Serie mensual.
 * @returns {JSX.Element} Card.
 */
export default function BalanceEvolutionHero({
  totalBalance,
  currency,
  balanceChange,
  evolution,
}) {
  const theme = useTheme();
  const isPositiveChange = balanceChange >= 0;

  const categories = (evolution ?? []).map((point) =>
    formatMonthLabel(point.month, true),
  );
  const series = (evolution ?? []).map((point) => Math.round(point.balance));

  const chartOptions = useChart({
    chart: { sparkline: { enabled: false }, toolbar: { show: false } },
    colors: [theme.palette.primary.main],
    fill: {
      type: 'gradient',
      gradient: {
        shadeIntensity: 1,
        opacityFrom: 0.3,
        opacityTo: 0,
        stops: [0, 90, 100],
      },
    },
    stroke: { curve: 'smooth', width: 3 },
    xaxis: {
      categories,
      labels: { style: { fontSize: '12px' } },
    },
    yaxis: {
      labels: {
        formatter: (value) => fNumber(value),
      },
    },
    tooltip: {
      y: { formatter: (value) => formatBalance(value, currency) },
    },
    grid: {
      strokeDashArray: 3,
      padding: { top: 8, right: 16, bottom: 0, left: 8 },
    },
  });

  return (
    <Card>
      <CardHeader
        title="Patrimonio neto"
        subheader="Evolución del cierre mensual descontando deudas de tarjeta"
      />

      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        sx={{
          px: 3,
          mt: 1,
          gap: 2,
          alignItems: { sm: 'baseline' },
          flexWrap: 'wrap',
        }}
      >
        <Typography variant="h3" sx={{ lineHeight: 1.1 }}>
          {formatBalance(totalBalance, currency)}
        </Typography>

        <Stack direction="row" sx={{ alignItems: 'center', gap: 0.5 }}>
          <Iconify
            width={20}
            icon={
              isPositiveChange
                ? 'solar:double-alt-arrow-up-bold-duotone'
                : 'solar:double-alt-arrow-down-bold-duotone'
            }
            sx={{
              color: isPositiveChange ? 'success.main' : 'error.main',
              flexShrink: 0,
            }}
          />
          <Typography
            variant="subtitle2"
            sx={{ color: isPositiveChange ? 'success.main' : 'error.main' }}
          >
            {isPositiveChange ? '+' : ''}
            {balanceChange.toFixed(1)}%
          </Typography>
          <Typography variant="body2" color="text.secondary">
            vs inicio del período
          </Typography>
        </Stack>
      </Stack>

      <Box sx={{ px: 1.5, pb: 2.5, pt: 1 }}>
        <Chart
          type="area"
          series={[{ name: 'Patrimonio', data: series }]}
          options={chartOptions}
          sx={{ height: 280 }}
        />
      </Box>
    </Card>
  );
}
