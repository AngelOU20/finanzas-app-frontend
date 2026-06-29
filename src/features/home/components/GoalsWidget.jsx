import { useNavigate } from 'react-router';

import {
  Box,
  Button,
  Card,
  CardHeader,
  CircularProgress,
  LinearProgress,
  Stack,
  Typography,
} from '@mui/material';

import { Iconify } from '@/components/iconify';
import { resolveIcon } from '@/icons/registry';

import { formatBalance } from '@/features/cuentas/utils';
import { useGoals } from '@/features/objetivos/hooks/useGoals';
import {
  formatMonthsRemaining,
  getGoalVisualStatus,
  getPercentRounded,
  getStatusColor,
} from '@/features/objetivos/utils';

const TOP_GOALS = 3;

/**
 * Widget compacto para el home: top objetivos activos ordenados por
 * fecha objetivo (los más próximos primero). Los archivados y los ya
 * completados se ocultan.
 *
 * Cada fila muestra icono, nombre, barra de progreso lineal, % y
 * meses restantes.
 *
 * @returns {JSX.Element} Card.
 */
export default function GoalsWidget() {
  const navigate = useNavigate();
  const { data, isLoading } = useGoals();

  const topGoals = (data ?? [])
    .filter((g) => !g.is_completed && !g.is_archived)
    .slice()
    .sort((a, b) => {
      // Los que tienen target_date primero, ordenados ascendente.
      if (a.target_date && b.target_date)
        return a.target_date.localeCompare(b.target_date);
      if (a.target_date) return -1;
      if (b.target_date) return 1;
      return 0;
    })
    .slice(0, TOP_GOALS);

  return (
    <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <CardHeader
        title="Próximos objetivos"
        subheader={
          isLoading
            ? 'Cargando...'
            : topGoals.length === 0
              ? 'Sin objetivos activos'
              : `Los ${topGoals.length} más cercanos a la meta`
        }
        action={
          <Button
            size="small"
            color="inherit"
            onClick={() => navigate('/objetivos')}
            endIcon={<Iconify icon="eva:arrow-ios-forward-fill" />}
          >
            Ver todos
          </Button>
        }
      />

      {isLoading ? (
        <Stack sx={{ alignItems: 'center', py: 4, flex: 1 }}>
          <CircularProgress size={28} />
        </Stack>
      ) : topGoals.length === 0 ? (
        <Stack sx={{ alignItems: 'center', py: 5, px: 3, gap: 1.5, flex: 1 }}>
          <Typography variant="body2" color="text.secondary" textAlign="center">
            Definí una meta de ahorro y registrá aportes para ver tu progreso.
          </Typography>
          <Button
            variant="outlined"
            size="small"
            onClick={() => navigate('/objetivos/nuevo')}
            startIcon={<Iconify icon={resolveIcon('plus')} />}
          >
            Crear objetivo
          </Button>
        </Stack>
      ) : (
        <Stack
          divider={
            <Box sx={{ borderTop: '1px dashed', borderColor: 'divider' }} />
          }
          sx={{ px: 3, pb: 3 }}
        >
          {topGoals.map((goal) => {
            const color = goal.color || '#637381';
            const percent = getPercentRounded(goal);
            const status = getGoalVisualStatus(goal);

            return (
              <Stack
                key={goal.id}
                onClick={() => navigate(`/objetivos/${goal.id}`)}
                sx={{
                  py: 1.75,
                  gap: 0.75,
                  cursor: 'pointer',
                  borderRadius: 1,
                  mx: -1,
                  px: 1,
                  transition: (theme) =>
                    theme.transitions.create('background-color', {
                      duration: theme.transitions.duration.shorter,
                    }),
                  '&:hover': { bgcolor: 'action.hover' },
                }}
              >
                <Stack direction="row" sx={{ alignItems: 'center', gap: 1.5 }}>
                  <Box
                    sx={{
                      width: 32,
                      height: 32,
                      borderRadius: 1,
                      display: 'grid',
                      placeItems: 'center',
                      color,
                      bgcolor: `${color}1F`,
                      flexShrink: 0,
                    }}
                  >
                    <Iconify
                      icon={resolveIcon(goal.icon || 'target')}
                      width={18}
                    />
                  </Box>
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography variant="subtitle2" noWrap>
                      {goal.name}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {formatBalance(goal.current_amount, goal.currency)} /{' '}
                      {formatBalance(goal.target_amount, goal.currency)}
                      {goal.months_remaining !== null &&
                      goal.months_remaining !== undefined
                        ? ` · ${formatMonthsRemaining(goal.months_remaining)}`
                        : ''}
                    </Typography>
                  </Box>
                  <Typography
                    variant="subtitle2"
                    sx={{
                      color: `${getStatusColor(status)}.main`,
                      flexShrink: 0,
                    }}
                  >
                    {percent}%
                  </Typography>
                </Stack>
                <LinearProgress
                  variant="determinate"
                  value={percent}
                  color={getStatusColor(status)}
                  sx={{
                    height: 6,
                    borderRadius: 3,
                    bgcolor: (theme) => theme.palette.action.hover,
                    '& .MuiLinearProgress-bar': { borderRadius: 3 },
                  }}
                />
              </Stack>
            );
          })}
        </Stack>
      )}
    </Card>
  );
}
