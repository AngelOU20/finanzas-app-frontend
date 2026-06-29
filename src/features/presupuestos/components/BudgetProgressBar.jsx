import { Box, LinearProgress } from '@mui/material';

import { capPercent, getStatusColor } from '@/features/presupuestos/utils';

/**
 * Barra de progreso para un presupuesto, coloreada según `status`.
 *
 * El backend devuelve `percent_used` sin cap (puede ser >100 si se
 * excedió), pero `LinearProgress` solo acepta `[0, 100]`. Usamos
 * `capPercent` para la barra y dejamos el número crudo para el texto
 * que la acompaña.
 *
 * @param {object} props - Props del componente.
 * @param {number} props.percent - `percent_used` del backend.
 * @param {string} props.status - `BUDGET_STATUS`.
 * @param {object} [props.sx] - Override de estilos del contenedor.
 * @param {number} [props.height=10] - Alto de la barra.
 * @returns {JSX.Element} Barra de progreso.
 */
export default function BudgetProgressBar({ percent, status, sx, height = 10 }) {
  const color = getStatusColor(status);
  const value = capPercent(percent);

  return (
    <Box sx={sx}>
      <LinearProgress
        variant="determinate"
        value={value}
        color={color}
        sx={{
          height,
          borderRadius: height / 2,
          bgcolor: (theme) => theme.palette.action.hover,
          '& .MuiLinearProgress-bar': {
            borderRadius: height / 2,
          },
        }}
      />
    </Box>
  );
}
