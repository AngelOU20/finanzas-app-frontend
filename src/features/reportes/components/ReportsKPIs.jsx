import { Box, Card, Stack, Typography } from '@mui/material';
import { useTheme } from '@mui/material/styles';

import { Iconify } from '@/components/iconify';

import { formatBalance } from '@/features/cuentas/utils';

/**
 * Card de un KPI individual: label, valor formateado, % de cambio
 * coloreado y un icono coherente con el tipo (entra / sale / neto).
 *
 * @param {object} props - Props del componente.
 * @param {string} props.label - Etiqueta del KPI.
 * @param {number} props.value - Valor numérico.
 * @param {string} props.currency - ISO 4217 para formatear.
 * @param {number} props.percentChange - Cambio % vs período anterior.
 * @param {string} props.iconKey - Icono de Iconify.
 * @param {string} props.color - Color hex/token del icono.
 * @param {boolean} [props.invertChangeColor] - Si `true`, un cambio
 *   positivo se pinta de rojo y uno negativo de verde (útil para gastos:
 *   subir el gasto es "malo", bajarlo es "bueno").
 * @returns {JSX.Element} Card.
 */
function KPICard({
  label,
  value,
  currency,
  percentChange,
  iconKey,
  color,
  invertChangeColor = false,
}) {
  const isUp = percentChange >= 0;
  const isPositiveSemantic = invertChangeColor ? !isUp : isUp;
  const changeColor = isPositiveSemantic ? 'success.main' : 'error.main';

  return (
    <Card sx={{ p: 3, height: '100%' }}>
      <Stack direction="row" sx={{ alignItems: 'center', gap: 2 }}>
        <Box
          sx={{
            width: 48,
            height: 48,
            borderRadius: '50%',
            display: 'grid',
            placeItems: 'center',
            color,
            bgcolor: `${color}1F`,
            flexShrink: 0,
          }}
        >
          <Iconify icon={iconKey} width={24} />
        </Box>

        <Stack sx={{ minWidth: 0 }}>
          <Typography variant="overline" color="text.secondary">
            {label}
          </Typography>
          <Typography variant="h5" noWrap>
            {formatBalance(value, currency)}
          </Typography>
        </Stack>
      </Stack>

      <Stack direction="row" sx={{ mt: 2, alignItems: 'center', gap: 0.5 }}>
        <Iconify
          width={18}
          icon={
            isUp
              ? 'solar:double-alt-arrow-up-bold-duotone'
              : 'solar:double-alt-arrow-down-bold-duotone'
          }
          sx={{ color: changeColor, flexShrink: 0 }}
        />
        <Typography variant="subtitle2" sx={{ color: changeColor }}>
          {isUp ? '+' : ''}
          {percentChange.toFixed(1)}%
        </Typography>
        <Typography variant="caption" color="text.secondary">
          vs período anterior
        </Typography>
      </Stack>
    </Card>
  );
}

/**
 * Fila de 3 KPIs del rango: Ingresos · Gastos · Neto.
 *
 * @param {object} props - Props del componente.
 * @param {number} props.income - Ingresos.
 * @param {number} props.expense - Gastos.
 * @param {number} props.net - Neto.
 * @param {number} props.incomeChange - Cambio % vs período anterior.
 * @param {number} props.expenseChange - Cambio % vs período anterior.
 * @param {number} props.netChange - Cambio % vs período anterior.
 * @param {string} props.currency - ISO 4217.
 * @returns {JSX.Element} Fila de cards.
 */
export default function ReportsKPIs({
  income,
  expense,
  net,
  incomeChange,
  expenseChange,
  netChange,
  currency,
}) {
  const theme = useTheme();

  return (
    <Box
      sx={{
        display: 'grid',
        gap: 2,
        gridTemplateColumns: {
          xs: '1fr',
          sm: 'repeat(3, 1fr)',
        },
      }}
    >
      <KPICard
        label="Ingresos"
        value={income}
        currency={currency}
        percentChange={incomeChange}
        iconKey="solar:arrow-up-bold-duotone"
        color={theme.palette.success.main}
      />
      <KPICard
        label="Gastos"
        value={expense}
        currency={currency}
        percentChange={expenseChange}
        iconKey="solar:arrow-down-bold-duotone"
        color={theme.palette.error.main}
        invertChangeColor
      />
      <KPICard
        label="Neto"
        value={net}
        currency={currency}
        percentChange={netChange}
        iconKey="solar:scale-bold-duotone"
        color={theme.palette.info.main}
      />
    </Box>
  );
}
