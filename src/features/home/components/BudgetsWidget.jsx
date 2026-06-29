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
import { useBudgets } from '@/features/presupuestos/hooks/useBudgets';
import {
  capPercent,
  getCurrentMonth,
  getStatusColor,
} from '@/features/presupuestos/utils';

/**
 * Widget compacto para el home: top 3 presupuestos activos del mes
 * actual ordenados por `percent_used` desc (los que más cerca están
 * del límite).
 *
 * Si no hay presupuestos, muestra un empty state con CTA.
 *
 * @returns {JSX.Element} Card.
 */
export default function BudgetsWidget() {
  const navigate = useNavigate();
  const month = getCurrentMonth();
  const { data, isLoading } = useBudgets({ month, only_active: true });

  const topBudgets = (data ?? [])
    .slice()
    .sort(
      (a, b) =>
        Number.parseFloat(b.percent_used ?? 0) -
        Number.parseFloat(a.percent_used ?? 0),
    )
    .slice(0, 3);

  return (
    <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <CardHeader
        title="Presupuestos del mes"
        subheader={
          isLoading
            ? 'Cargando...'
            : topBudgets.length === 0
              ? 'Sin presupuestos activos'
              : `Top ${topBudgets.length} más cercanos al límite`
        }
        action={
          <Button
            size="small"
            color="inherit"
            onClick={() => navigate('/presupuestos')}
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
      ) : topBudgets.length === 0 ? (
        <Stack sx={{ alignItems: 'center', py: 5, px: 3, gap: 1.5, flex: 1 }}>
          <Typography variant="body2" color="text.secondary" textAlign="center">
            Definí límites mensuales por categoría para evitar gastar de más.
          </Typography>
          <Button
            variant="outlined"
            size="small"
            onClick={() => navigate('/presupuestos/nuevo')}
            startIcon={<Iconify icon={resolveIcon('plus')} />}
          >
            Crear presupuesto
          </Button>
        </Stack>
      ) : (
        <Stack
          divider={
            <Box sx={{ borderTop: '1px dashed', borderColor: 'divider' }} />
          }
          sx={{ px: 3, pb: 3 }}
        >
          {topBudgets.map((budget) => {
            const category = budget.category || {};
            const color = category.color || '#637381';
            const percent = capPercent(budget.percent_used);

            return (
              <Stack
                key={budget.id}
                onClick={() => navigate(`/presupuestos/${budget.id}`)}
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
                      icon={resolveIcon(category.icon || 'tag')}
                      width={18}
                    />
                  </Box>
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography variant="subtitle2" noWrap>
                      {category.name ?? 'Categoría'}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {formatBalance(budget.consumed, budget.currency)} /{' '}
                      {formatBalance(budget.amount, budget.currency)}
                    </Typography>
                  </Box>
                  <Typography
                    variant="subtitle2"
                    sx={{
                      color: `${getStatusColor(budget.status)}.main`,
                      flexShrink: 0,
                    }}
                  >
                    {percent.toFixed(0)}%
                  </Typography>
                </Stack>
                <LinearProgress
                  variant="determinate"
                  value={percent}
                  color={getStatusColor(budget.status)}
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
