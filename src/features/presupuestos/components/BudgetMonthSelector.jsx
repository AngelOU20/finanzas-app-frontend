import { IconButton, Stack, Tooltip, Typography } from '@mui/material';

import { Iconify } from '@/components/iconify';

import {
  formatPeriodMonth,
  getCurrentMonth,
  shiftMonth,
} from '@/features/presupuestos/utils';

/**
 * Selector de mes para la lista de presupuestos.
 *
 * Layout: `< Mayo 2026 >` con dos botones de flecha y el mes al medio.
 * Si el mes activo NO es el mes actual, ofrece un botón "Hoy" para
 * volver rápido.
 *
 * @param {object} props - Props del componente.
 * @param {string} props.value - Mes activo (`YYYY-MM`).
 * @param {Function} props.onChange - Callback con el nuevo mes.
 * @param {object} [props.sx] - Override de estilos.
 * @returns {JSX.Element} Selector de mes.
 */
export default function BudgetMonthSelector({ value, onChange, sx }) {
  const currentMonth = getCurrentMonth();
  const isCurrent = value === currentMonth;

  return (
    <Stack direction="row" sx={[{ alignItems: 'center', gap: 0.5 }, sx]}>
      <Tooltip title="Mes anterior">
        <IconButton size="small" onClick={() => onChange(shiftMonth(value, -1))}>
          <Iconify icon="eva:arrow-ios-back-fill" />
        </IconButton>
      </Tooltip>

      <Typography
        variant="subtitle1"
        sx={{ minWidth: 160, textAlign: 'center', textTransform: 'capitalize' }}
      >
        {formatPeriodMonth(value)}
      </Typography>

      <Tooltip title="Mes siguiente">
        <IconButton size="small" onClick={() => onChange(shiftMonth(value, 1))}>
          <Iconify icon="eva:arrow-ios-forward-fill" />
        </IconButton>
      </Tooltip>

      {!isCurrent && (
        <Tooltip title="Volver al mes actual">
          <IconButton
            size="small"
            color="primary"
            onClick={() => onChange(currentMonth)}
            sx={{ ml: 0.5 }}
          >
            <Iconify icon="solar:refresh-bold-duotone" />
          </IconButton>
        </Tooltip>
      )}
    </Stack>
  );
}
