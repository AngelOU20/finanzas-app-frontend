import { Box, Card, Stack, Typography } from '@mui/material';
import { useTheme } from '@mui/material/styles';

import { Chart, useChart } from '@/components/chart';

/**
 * Devuelve un texto interpretativo según la tasa de ahorro.
 * Sirve como guía cualitativa al usuario sin sermonearlo.
 *
 * Si la tasa supera 100% es matemáticamente imposible con datos sanos
 * (requeriría gastos negativos), así que mostramos un tono especial
 * "anómalo" que avisa al usuario sin asustarlo.
 *
 * @param {number} rate - Tasa de ahorro %.
 * @returns {{ title: string, hint: string, tone: string }}.
 */
function getSavingsTone(rate) {
  if (!Number.isFinite(rate)) {
    return {
      title: 'Sin datos',
      hint: 'No se puede calcular la tasa con la información del período.',
      tone: 'text.secondary',
    };
  }
  if (rate > 100) {
    return {
      title: 'Tasa anómala',
      hint: 'La tasa supera el 100%, lo que indica algún tx con monto en formato raro. Revisá la lista de transacciones del período.',
      tone: 'warning.main',
    };
  }
  if (rate >= 30) {
    return {
      title: 'Excelente',
      hint: 'Estás ahorrando un porcentaje muy saludable.',
      tone: 'success.main',
    };
  }
  if (rate >= 15) {
    return {
      title: 'Bien encaminado',
      hint: 'Tu tasa está por encima del promedio recomendado.',
      tone: 'info.main',
    };
  }
  if (rate >= 5) {
    return {
      title: 'Espacio para mejorar',
      hint: 'Apuntá a un 15–20% para construir colchón financiero.',
      tone: 'warning.main',
    };
  }
  if (rate > 0) {
    return {
      title: 'Ahorro mínimo',
      hint: 'Revisar gastos recurrentes puede ayudar a despegar.',
      tone: 'warning.main',
    };
  }
  return {
    title: 'Saldo en rojo',
    hint: 'Los gastos superan a los ingresos en el período.',
    tone: 'error.main',
  };
}

/**
 * Formatea la tasa de ahorro con cap visual:
 * - Valores no finitos → "—"
 * - `> 100%` → ">100%" (anómalo)
 * - `< -100%` → "<-100%" (déficit gigante)
 * - Normal → "42.5%"
 *
 * @param {number} rate - Tasa de ahorro %.
 * @returns {string} Texto listo para renderizar.
 */
function formatSavingsRate(rate) {
  if (!Number.isFinite(rate)) return '—';
  if (rate > 100) return '>100%';
  if (rate < -100) return '<-100%';
  return `${rate.toFixed(1)}%`;
}

/**
 * Card destacada con la tasa de ahorro del período: radial chart al
 * lado izquierdo + interpretación cualitativa a la derecha.
 *
 * **Detalle de implementación**: el número porcentual se renderiza
 * como `Typography` MUI superpuesto al chart con `position: absolute`,
 * en vez de pasar un `dataLabels.value.formatter` a ApexCharts. Esta
 * decisión evita un bug donde el formatter quedaba cacheado y se
 * mostraba el valor crudo sin truncar (overflow del label). Como
 * bonus, queda totalmente estilable con el theme.
 *
 * @param {object} props - Props del componente.
 * @param {number} props.savingsRate - `(neto/ingresos)*100`. Puede ser
 *   negativo si los gastos superan a los ingresos.
 * @returns {JSX.Element} Card.
 */
export default function SavingsRateCard({ savingsRate }) {
  const theme = useTheme();
  const tone = getSavingsTone(savingsRate);
  const safeRate = Number.isFinite(savingsRate) ? savingsRate : 0;
  const clamped = Math.max(0, Math.min(100, safeRate));
  const displayLabel = formatSavingsRate(savingsRate);

  const trackColor =
    tone.tone === 'success.main'
      ? theme.palette.success.main
      : tone.tone === 'info.main'
        ? theme.palette.info.main
        : tone.tone === 'warning.main'
          ? theme.palette.warning.main
          : tone.tone === 'error.main'
            ? theme.palette.error.main
            : theme.palette.grey[500];

  const chartOptions = useChart({
    chart: { sparkline: { enabled: true } },
    colors: [trackColor],
    fill: {
      type: 'gradient',
      gradient: {
        colorStops: [
          { offset: 0, color: trackColor, opacity: 0.8 },
          { offset: 100, color: trackColor, opacity: 1 },
        ],
      },
    },
    stroke: { lineCap: 'round' },
    plotOptions: {
      radialBar: {
        hollow: { size: '64%' },
        track: { background: theme.palette.action.hover, strokeWidth: '100%' },
        // Apagamos los labels nativos del radial — el % grande lo
        // rendereamos nosotros con un Typography superpuesto (ver el
        // Box con `position: absolute` abajo).
        dataLabels: {
          name: { show: false },
          value: { show: false },
          total: { show: false },
        },
      },
    },
  });

  return (
    <Card sx={{ p: 3 }}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        sx={{ alignItems: { sm: 'center' }, gap: 3 }}
      >
        <Box
          sx={{
            width: 140,
            height: 140,
            flexShrink: 0,
            mx: { xs: 'auto', sm: 0 },
            position: 'relative',
          }}
        >
          <Chart
            type="radialBar"
            series={[clamped]}
            options={chartOptions}
            sx={{ width: 140, height: 140 }}
          />

          {/* Label porcentual superpuesto al centro del radial. */}
          <Box
            sx={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              pointerEvents: 'none',
            }}
          >
            <Typography
              variant="h6"
              sx={{
                fontWeight: 700,
                color: 'text.primary',
                lineHeight: 1,
              }}
            >
              {displayLabel}
            </Typography>
          </Box>
        </Box>

        <Stack sx={{ flex: 1, minWidth: 0 }}>
          <Typography variant="overline" color="text.secondary">
            Tasa de ahorro
          </Typography>
          <Typography variant="h5" sx={{ color: tone.tone }}>
            {tone.title}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            {tone.hint}
          </Typography>
          <Typography
            variant="caption"
            color="text.disabled"
            sx={{ mt: 1, display: 'block' }}
          >
            Calculada como (Ingresos − Gastos) / Ingresos del período.
          </Typography>
        </Stack>
      </Stack>
    </Card>
  );
}
