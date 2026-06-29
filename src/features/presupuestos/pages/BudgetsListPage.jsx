import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router';

import {
  Alert,
  Box,
  Button,
  Card,
  CircularProgress,
  FormControlLabel,
  Stack,
  Switch,
  Typography,
} from '@mui/material';

import { SeoIllustration } from '@/assets/illustrations';
import { CustomBreadcrumbs } from '@/components/custom-breadcrumbs';
import { Iconify } from '@/components/iconify';
import { toast } from '@/components/snackbar';
import { DashboardContent } from '@/layouts/dashboard';
import { resolveIcon } from '@/icons/registry';
import { paths } from '@/routes/paths';

import ConfirmDeleteDialog from '@/features/categorias/components/ConfirmDeleteDialog';
import BudgetCard from '@/features/presupuestos/components/BudgetCard';
import BudgetMonthSelector from '@/features/presupuestos/components/BudgetMonthSelector';
import { useBudgets } from '@/features/presupuestos/hooks/useBudgets';
import { useDeleteBudget } from '@/features/presupuestos/hooks/useDeleteBudget';
import { useUpdateBudget } from '@/features/presupuestos/hooks/useUpdateBudget';
import { getCurrentMonth } from '@/features/presupuestos/utils';

/**
 * Página de listado de presupuestos del mes.
 *
 * Estructura:
 * 1. Breadcrumb + heading + CTA "Nuevo presupuesto"
 * 2. Selector de mes + toggle "Incluir pausados"
 * 3. Grid responsivo de `BudgetCard` (1/2/3 col)
 * 4. Empty state con ilustración si no hay presupuestos para el mes
 *
 * @returns {JSX.Element} Página.
 */
export default function BudgetsListPage() {
  const navigate = useNavigate();
  const [month, setMonth] = useState(getCurrentMonth());
  const [includePaused, setIncludePaused] = useState(true);
  const [budgetToDelete, setBudgetToDelete] = useState(null);

  const queryFilters = useMemo(() => {
    const filters = { month };
    if (!includePaused) filters.only_active = true;
    return filters;
  }, [month, includePaused]);

  const { data: budgets, isLoading, error } = useBudgets(queryFilters);
  const updateBudget = useUpdateBudget();
  const deleteBudget = useDeleteBudget();

  const handleTogglePause = (budget) => {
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
    if (!budgetToDelete) return;
    deleteBudget.mutate(budgetToDelete.id, {
      onSuccess: () => {
        toast.success('Presupuesto eliminado.');
        setBudgetToDelete(null);
      },
      onError: () => toast.error('No se pudo eliminar el presupuesto.'),
    });
  };

  const renderEmptyState = () => (
    <Card sx={{ py: 8, textAlign: 'center' }}>
      <Box
        sx={{
          mx: 'auto',
          mb: 3,
          width: 200,
          height: 'auto',
          color: 'text.disabled',
        }}
      >
        <SeoIllustration hideBackground />
      </Box>
      <Typography variant="h6">
        No tenés presupuestos para este mes
      </Typography>
      <Typography
        variant="body2"
        color="text.secondary"
        sx={{ mt: 1, mb: 3, maxWidth: 420, mx: 'auto' }}
      >
        Definí un límite mensual por categoría y nosotros te avisamos cuando
        te estés acercando al techo.
      </Typography>
      <Button
        variant="contained"
        onClick={() => navigate('/presupuestos/nuevo')}
        startIcon={<Iconify icon={resolveIcon('plus')} />}
      >
        Crear presupuesto
      </Button>
    </Card>
  );

  const renderContent = () => {
    if (isLoading) {
      return (
        <Stack sx={{ alignItems: 'center', py: 8 }}>
          <CircularProgress />
        </Stack>
      );
    }
    if (error) {
      return (
        <Alert severity="error">
          No se pudieron cargar los presupuestos. Intenta de nuevo en un momento.
        </Alert>
      );
    }
    if (!budgets?.length) {
      return renderEmptyState();
    }

    return (
      <Box
        sx={{
          display: 'grid',
          gap: 2.5,
          gridTemplateColumns: {
            xs: '1fr',
            md: 'repeat(2, 1fr)',
            lg: 'repeat(3, 1fr)',
          },
        }}
      >
        {budgets.map((budget) => (
          <BudgetCard
            key={budget.id}
            budget={budget}
            onView={() => navigate(`/presupuestos/${budget.id}`)}
            onEdit={() => navigate(`/presupuestos/${budget.id}/editar`)}
            onTogglePause={() => handleTogglePause(budget)}
            onDelete={() => setBudgetToDelete(budget)}
          />
        ))}
      </Box>
    );
  };

  return (
    <DashboardContent>
      <CustomBreadcrumbs
        heading="Presupuestos"
        links={[{ name: 'Inicio', href: paths.dashboard.root }, { name: 'Presupuestos' }]}
        action={
          <Button
            variant="contained"
            onClick={() => navigate('/presupuestos/nuevo')}
            startIcon={<Iconify icon={resolveIcon('plus')} />}
          >
            Nuevo presupuesto
          </Button>
        }
        sx={{ mb: 3 }}
      />

      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Definí límites mensuales por categoría y monitoreá tu consumo en
        tiempo real.
      </Typography>

      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        sx={{
          mb: 3,
          gap: 2,
          alignItems: { xs: 'flex-start', sm: 'center' },
          justifyContent: 'space-between',
          flexWrap: 'wrap',
        }}
      >
        <BudgetMonthSelector value={month} onChange={setMonth} />

        <FormControlLabel
          control={
            <Switch
              checked={includePaused}
              onChange={(event) => setIncludePaused(event.target.checked)}
            />
          }
          label="Incluir pausados"
        />
      </Stack>

      {renderContent()}

      <ConfirmDeleteDialog
        open={!!budgetToDelete}
        title="Eliminar presupuesto"
        description={
          budgetToDelete
            ? `¿Querés eliminar el presupuesto de "${budgetToDelete.category?.name}"? Esta acción no se puede deshacer.`
            : ''
        }
        loading={deleteBudget.isPending}
        onConfirm={handleConfirmDelete}
        onClose={() => setBudgetToDelete(null)}
      />
    </DashboardContent>
  );
}
