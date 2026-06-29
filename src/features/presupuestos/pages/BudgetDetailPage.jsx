import { useState } from 'react';
import { useNavigate, useParams } from 'react-router';

import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  IconButton,
  MenuItem,
  MenuList,
  Stack,
  Tooltip,
  Typography,
} from '@mui/material';
import { usePopover } from 'minimal-shared/hooks';

import { CustomBreadcrumbs } from '@/components/custom-breadcrumbs';
import { CustomPopover } from '@/components/custom-popover';
import { Iconify } from '@/components/iconify';
import { Label } from '@/components/label';
import { toast } from '@/components/snackbar';
import { DashboardContent } from '@/layouts/dashboard';
import { resolveIcon } from '@/icons/registry';
import { paths } from '@/routes/paths';

import ConfirmDeleteDialog from '@/features/categorias/components/ConfirmDeleteDialog';
import { formatBalance } from '@/features/cuentas/utils';
import BudgetProgressBar from '@/features/presupuestos/components/BudgetProgressBar';
import { useBudget } from '@/features/presupuestos/hooks/useBudget';
import { useBudgetTransactions } from '@/features/presupuestos/hooks/useBudgetTransactions';
import { useDeleteBudget } from '@/features/presupuestos/hooks/useDeleteBudget';
import { useUpdateBudget } from '@/features/presupuestos/hooks/useUpdateBudget';
import {
  capPercent,
  formatPeriodMonth,
  getDaysRemainingInMonth,
  getStatusLabel,
} from '@/features/presupuestos/utils';

const formatDateLong = (isoDate) => {
  if (!isoDate) return '';
  const d = new Date(`${isoDate}T00:00:00`);
  return d.toLocaleDateString('es-AR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

/**
 * Card pequeño con una métrica del presupuesto.
 *
 * @param {object} props - Props del componente.
 * @param {string} props.label - Etiqueta.
 * @param {string} props.value - Valor formateado.
 * @param {string} props.iconKey - Icono.
 * @param {string} props.color - Color (hex o token).
 * @returns {JSX.Element} Card.
 */
function StatCard({ label, value, iconKey, color }) {
  return (
    <Card sx={{ p: 2.5, flex: '1 1 200px', minWidth: 200 }}>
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
          }}
        >
          <Iconify icon={resolveIcon(iconKey)} width={24} />
        </Box>
        <Stack sx={{ minWidth: 0 }}>
          <Typography variant="overline" color="text.secondary">
            {label}
          </Typography>
          <Typography variant="h6" noWrap>
            {value}
          </Typography>
        </Stack>
      </Stack>
    </Card>
  );
}

/**
 * Página de detalle de un presupuesto.
 *
 * Layout:
 * 1. Hero card con gradient + categoría + barra de progreso grande + monto consumido
 * 2. 3 stat cards: Restante / Consumido / Días del mes
 * 3. Lista de transacciones que consumieron el presupuesto este mes
 *
 * @returns {JSX.Element} Página.
 */
export default function BudgetDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const menu = usePopover();

  const { data: budget, isLoading, error } = useBudget(id);
  const { data: transactions, isLoading: isLoadingTx } = useBudgetTransactions(id);
  const updateBudget = useUpdateBudget();
  const deleteBudget = useDeleteBudget();
  const [confirmDelete, setConfirmDelete] = useState(false);

  const handleTogglePause = () => {
    if (!budget) return;
    updateBudget.mutate(
      { id: budget.id, payload: { is_active: !budget.is_active } },
      {
        onSuccess: () =>
          toast.success(
            budget.is_active ? 'Presupuesto pausado.' : 'Presupuesto reactivado.',
          ),
        onError: () => toast.error('No se pudo actualizar el presupuesto.'),
      },
    );
  };

  const handleConfirmDelete = () => {
    if (!budget) return;
    deleteBudget.mutate(budget.id, {
      onSuccess: () => {
        toast.success('Presupuesto eliminado.');
        navigate('/presupuestos');
      },
      onError: () => toast.error('No se pudo eliminar el presupuesto.'),
      onSettled: () => setConfirmDelete(false),
    });
  };

  if (isLoading) {
    return (
      <DashboardContent>
        <Stack sx={{ alignItems: 'center', py: 8 }}>
          <CircularProgress />
        </Stack>
      </DashboardContent>
    );
  }

  if (error || !budget) {
    return (
      <DashboardContent>
        <Alert severity="error">
          No se pudo cargar este presupuesto o no existe.
        </Alert>
      </DashboardContent>
    );
  }

  const category = budget.category ?? {};
  const color = category.color || '#637381';
  const daysLeft = getDaysRemainingInMonth(budget.period_month);
  const isPaused = !budget.is_active;
  const isOver = Number.parseFloat(budget.remaining) < 0;

  return (
    <DashboardContent>
      <CustomBreadcrumbs
        heading={`Presupuesto: ${category.name ?? 'Sin categoría'}`}
        links={[
          { name: 'Inicio', href: paths.dashboard.root },
          { name: 'Presupuestos', href: '/presupuestos' },
          { name: category.name ?? 'Detalle' },
        ]}
        action={
          <Stack direction="row" sx={{ gap: 1.5 }}>
            <Button
              variant="outlined"
              color="inherit"
              onClick={() => navigate(`/presupuestos/${id}/editar`)}
              startIcon={<Iconify icon={resolveIcon('edit')} />}
            >
              Editar
            </Button>
            <Tooltip title="Más acciones">
              <IconButton onClick={menu.onOpen}>
                <Iconify icon="eva:more-vertical-fill" />
              </IconButton>
            </Tooltip>
          </Stack>
        }
        sx={{ mb: 3 }}
      />

      <CustomPopover open={menu.open} anchorEl={menu.anchorEl} onClose={menu.onClose}>
        <MenuList>
          <MenuItem
            onClick={() => {
              menu.onClose();
              handleTogglePause();
            }}
            sx={{ color: isPaused ? 'success.main' : 'warning.main' }}
          >
            <Iconify
              icon={
                isPaused
                  ? 'solar:play-bold-duotone'
                  : 'solar:pause-bold-duotone'
              }
            />
            {isPaused ? 'Reactivar' : 'Pausar'}
          </MenuItem>
          <MenuItem
            onClick={() => {
              menu.onClose();
              setConfirmDelete(true);
            }}
            sx={{ color: 'error.main' }}
          >
            <Iconify icon={resolveIcon('delete')} />
            Eliminar
          </MenuItem>
        </MenuList>
      </CustomPopover>

      {/* Hero */}
      <Card
        sx={(theme) => ({
          p: { xs: 3, md: 4 },
          mb: 3,
          color: 'common.white',
          background: `linear-gradient(135deg, ${theme.palette.primary.darker} 0%, ${color} 100%)`,
          position: 'relative',
          overflow: 'hidden',
          '&::before': {
            content: '""',
            position: 'absolute',
            top: -80,
            right: -80,
            width: 240,
            height: 240,
            borderRadius: '50%',
            bgcolor: 'rgba(255,255,255,0.08)',
          },
        })}
      >
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          sx={{
            gap: 3,
            alignItems: { md: 'center' },
            justifyContent: 'space-between',
            position: 'relative',
            mb: 3,
          }}
        >
          <Stack direction="row" sx={{ alignItems: 'center', gap: 2.5 }}>
            <Box
              sx={{
                width: 72,
                height: 72,
                borderRadius: 2,
                bgcolor: 'rgba(255,255,255,0.2)',
                display: 'grid',
                placeItems: 'center',
                flexShrink: 0,
              }}
            >
              <Iconify icon={resolveIcon(category.icon || 'tag')} width={40} />
            </Box>
            <Stack sx={{ minWidth: 0 }}>
              <Typography variant="overline" sx={{ color: 'rgba(255,255,255,0.72)' }}>
                Consumido {capPercent(budget.percent_used).toFixed(0)}%
              </Typography>
              <Typography variant="h3" sx={{ lineHeight: 1.1 }}>
                {formatBalance(budget.consumed, budget.currency)}
              </Typography>
              <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.86)', mt: 0.5 }}>
                de {formatBalance(budget.amount, budget.currency)} ·{' '}
                {formatPeriodMonth(budget.period_month)}
              </Typography>
              <Stack direction="row" sx={{ mt: 1, gap: 1, flexWrap: 'wrap' }}>
                <Label
                  variant="filled"
                  sx={{ bgcolor: 'rgba(255,255,255,0.18)', color: 'common.white' }}
                >
                  {getStatusLabel(budget.status)}
                </Label>
                {isPaused && (
                  <Label variant="filled" color="warning">
                    Pausado
                  </Label>
                )}
              </Stack>
            </Stack>
          </Stack>
        </Stack>

        <BudgetProgressBar
          percent={budget.percent_used}
          status={budget.status}
          height={14}
          sx={{
            // Overrides para que se vea bien sobre el gradient
            '& .MuiLinearProgress-root': { bgcolor: 'rgba(255,255,255,0.24)' },
          }}
        />
      </Card>

      {/* Stats */}
      <Stack direction="row" sx={{ gap: 2, flexWrap: 'wrap', mb: 3 }}>
        <StatCard
          label={isOver ? 'Excediste por' : 'Te queda'}
          value={formatBalance(
            isOver
              ? Math.abs(Number.parseFloat(budget.remaining))
              : budget.remaining,
            budget.currency,
          )}
          iconKey={isOver ? 'arrow-down' : 'arrow-up'}
          color={isOver ? '#FF5630' : '#00A76F'}
        />
        <StatCard
          label="Consumido"
          value={formatBalance(budget.consumed, budget.currency)}
          iconKey="chart"
          color="#00B8D9"
        />
        <StatCard
          label="Días del mes"
          value={daysLeft === 0 ? 'Mes cerrado' : `${daysLeft} restantes`}
          iconKey="settings"
          color="#7635DC"
        />
      </Stack>

      {/* Transacciones */}
      <Card>
        <CardContent>
          <Stack
            direction="row"
            sx={{ alignItems: 'center', justifyContent: 'space-between', mb: 2 }}
          >
            <Stack>
              <Typography variant="h6">Movimientos</Typography>
              <Typography variant="body2" color="text.secondary">
                Transacciones que consumieron este presupuesto en{' '}
                {formatPeriodMonth(budget.period_month).toLowerCase()}
              </Typography>
            </Stack>
            <Button
              size="small"
              color="inherit"
              onClick={() =>
                navigate(
                  `/transacciones?category=${category.id}&month=${budget.period_month}`,
                )
              }
              endIcon={<Iconify icon="eva:arrow-ios-forward-fill" />}
            >
              Ver en transacciones
            </Button>
          </Stack>

          {isLoadingTx ? (
            <Stack sx={{ alignItems: 'center', py: 4 }}>
              <CircularProgress />
            </Stack>
          ) : !transactions?.length ? (
            <Stack sx={{ alignItems: 'center', py: 6, gap: 1 }}>
              <Typography variant="body2" color="text.secondary">
                Todavía no hay gastos en esta categoría para el mes.
              </Typography>
            </Stack>
          ) : (
            <Stack
              divider={
                <Box sx={{ borderTop: '1px dashed', borderColor: 'divider' }} />
              }
            >
              {transactions.map((tx) => {
                const isHidden = Boolean(tx.is_hidden);
                return (
                  <Stack
                    key={tx.id}
                    direction="row"
                    sx={{
                      alignItems: 'center',
                      gap: 2,
                      py: 1.75,
                      cursor: 'pointer',
                      opacity: isHidden ? 0.6 : 1,
                      '&:hover': { bgcolor: 'action.hover' },
                    }}
                    onClick={() => navigate(`/transacciones/${tx.id}/editar`)}
                  >
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Stack direction="row" sx={{ alignItems: 'center', gap: 0.75 }}>
                        {isHidden && (
                          <Tooltip title="Oculta del listado principal (sigue contando para el consumo)">
                            <Box
                              component="span"
                              sx={{
                                display: 'inline-flex',
                                color: 'text.disabled',
                                flexShrink: 0,
                              }}
                            >
                              <Iconify icon="eva:eye-off-outline" width={16} />
                            </Box>
                          </Tooltip>
                        )}
                        <Typography variant="subtitle2" noWrap>
                          {tx.description || category.name || '—'}
                        </Typography>
                      </Stack>
                      <Typography variant="caption" color="text.secondary">
                        {formatDateLong(tx.date)}
                        {tx.account?.name ? ` · ${tx.account.name}` : ''}
                      </Typography>
                    </Box>
                    <Typography
                      variant="subtitle2"
                      sx={{ color: 'error.main', flexShrink: 0 }}
                    >
                      -{formatBalance(tx.amount, budget.currency)}
                    </Typography>
                  </Stack>
                );
              })}
            </Stack>
          )}
        </CardContent>
      </Card>

      <ConfirmDeleteDialog
        open={confirmDelete}
        title="Eliminar presupuesto"
        description={`¿Querés eliminar el presupuesto de "${category.name}"? Esta acción no se puede deshacer (las transacciones quedan intactas).`}
        loading={deleteBudget.isPending}
        onConfirm={handleConfirmDelete}
        onClose={() => setConfirmDelete(false)}
      />
    </DashboardContent>
  );
}
