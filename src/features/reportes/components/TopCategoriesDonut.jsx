import { Box, Card, CardHeader, Stack, Typography } from '@mui/material';

import { Chart, useChart } from '@/components/chart';

import { formatBalance } from '@/features/cuentas/utils';

/**
 * Donut reusable para "top categorías" — sirve tanto para gastos como
 * para ingresos. La lista pasada ya viene ordenada y con "Otros"
 * agrupado al final si superaba el top N.
 *
 * @param {object} props - Props del componente.
 * @param {string} props.title - Título de la card.
 * @param {string} [props.subheader] - Subtítulo.
 * @param {Array<{ label: string, value: number, color: string }>} props.categories - Datos.
 * @param {string} props.currency - ISO 4217.
 * @returns {JSX.Element} Card.
 */
export default function TopCategoriesDonut({
  title,
  subheader,
  categories,
  currency,
}) {
  const labels = (categories ?? []).map((c) => c.label);
  const values = (categories ?? []).map((c) => c.value);
  const colors = (categories ?? []).map((c) => c.color);
  const total = values.reduce((acc, n) => acc + n, 0);

  const chartOptions = useChart({
    chart: { sparkline: { enabled: true } },
    colors,
    labels,
    stroke: { width: 0 },
    dataLabels: { enabled: false },
    plotOptions: {
      pie: {
        donut: {
          size: '72%',
          labels: {
            show: true,
            value: {
              fontSize: '20px',
              fontWeight: 700,
              formatter: (val) => formatBalance(val, currency),
            },
            total: {
              show: true,
              label: 'Total',
              formatter: () => formatBalance(total, currency),
            },
          },
        },
      },
    },
    tooltip: {
      y: { formatter: (value) => formatBalance(value, currency) },
    },
    legend: { show: false },
  });

  if ((categories ?? []).length === 0) {
    return (
      <Card sx={{ p: 3, height: '100%' }}>
        <Typography variant="h6" sx={{ mb: 1 }}>
          {title}
        </Typography>
        {subheader && (
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            {subheader}
          </Typography>
        )}
        <Stack sx={{ alignItems: 'center', py: 6 }}>
          <Typography variant="body2" color="text.secondary">
            Sin datos en el período seleccionado.
          </Typography>
        </Stack>
      </Card>
    );
  }

  return (
    <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <CardHeader title={title} subheader={subheader} />

      <Box sx={{ px: 3, pt: 1, pb: 2 }}>
        <Chart
          type="donut"
          series={values}
          options={chartOptions}
          sx={{ height: 240 }}
        />
      </Box>

      <Stack sx={{ px: 3, pb: 3, gap: 1 }}>
        {categories.map((cat) => {
          const percent = total > 0 ? (cat.value / total) * 100 : 0;
          return (
            <Stack
              key={cat.label}
              direction="row"
              sx={{ alignItems: 'center', gap: 1.5 }}
            >
              <Box
                sx={{
                  width: 10,
                  height: 10,
                  borderRadius: '50%',
                  bgcolor: cat.color,
                  flexShrink: 0,
                }}
              />
              <Typography
                variant="body2"
                sx={{ flex: 1, minWidth: 0 }}
                noWrap
              >
                {cat.label}
              </Typography>
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ flexShrink: 0 }}
              >
                {percent.toFixed(1)}%
              </Typography>
              <Typography
                variant="subtitle2"
                sx={{ flexShrink: 0, minWidth: 100, textAlign: 'right' }}
              >
                {formatBalance(cat.value, currency)}
              </Typography>
            </Stack>
          );
        })}
      </Stack>
    </Card>
  );
}
