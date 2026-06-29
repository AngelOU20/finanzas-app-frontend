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

import AddContributionDialog from '@/features/objetivos/components/AddContributionDialog';
import GoalCard from '@/features/objetivos/components/GoalCard';
import { useArchiveGoal } from '@/features/objetivos/hooks/useArchiveGoal';
import { useGoals } from '@/features/objetivos/hooks/useGoals';
import { useUpdateGoal } from '@/features/objetivos/hooks/useUpdateGoal';

/**
 * Página de listado de objetivos.
 *
 * Estructura:
 * 1. Breadcrumb + heading + CTA "Nuevo objetivo"
 * 2. Toggle "Incluir archivados"
 * 3. Grid responsivo de `GoalCard` (1/2/3 col)
 * 4. Dialog para "+ Aporte" desde cada card sin salir del listado
 * 5. Empty state si no hay objetivos
 *
 * @returns {JSX.Element} Página.
 */
export default function GoalsListPage() {
  const navigate = useNavigate();
  const [includeArchived, setIncludeArchived] = useState(false);
  const [goalForContribution, setGoalForContribution] = useState(null);

  const queryFilters = useMemo(
    () => (includeArchived ? { include_archived: true } : undefined),
    [includeArchived],
  );

  const { data: goals, isLoading, error } = useGoals(queryFilters);
  const archiveGoal = useArchiveGoal();
  const updateGoal = useUpdateGoal();

  const handleArchiveToggle = (goal) => {
    if (goal.is_archived) {
      updateGoal.mutate(
        { id: goal.id, payload: { is_archived: false } },
        {
          onSuccess: () => toast.success('Objetivo desarchivado.'),
          onError: () => toast.error('No se pudo desarchivar el objetivo.'),
        },
      );
    } else {
      archiveGoal.mutate(goal.id, {
        onSuccess: () => toast.success('Objetivo archivado.'),
        onError: () => toast.error('No se pudo archivar el objetivo.'),
      });
    }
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
      <Typography variant="h6">Definí tu primer objetivo</Typography>
      <Typography
        variant="body2"
        color="text.secondary"
        sx={{ mt: 1, mb: 3, maxWidth: 420, mx: 'auto' }}
      >
        Ahorrá para algo importante: un viaje, una compra, un fondo de
        emergencia. Cargá aportes a medida que avanzás y mirá tu progreso
        en tiempo real.
      </Typography>
      <Button
        variant="contained"
        onClick={() => navigate('/objetivos/nuevo')}
        startIcon={<Iconify icon={resolveIcon('plus')} />}
      >
        Crear objetivo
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
          No se pudieron cargar los objetivos. Intenta de nuevo en un momento.
        </Alert>
      );
    }
    if (!goals?.length) {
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
        {goals.map((goal) => (
          <GoalCard
            key={goal.id}
            goal={goal}
            onView={() => navigate(`/objetivos/${goal.id}`)}
            onEdit={() => navigate(`/objetivos/${goal.id}/editar`)}
            onArchiveToggle={() => handleArchiveToggle(goal)}
            onAddContribution={() => setGoalForContribution(goal)}
          />
        ))}
      </Box>
    );
  };

  return (
    <DashboardContent>
      <CustomBreadcrumbs
        heading="Objetivos"
        links={[{ name: 'Inicio', href: paths.dashboard.root }, { name: 'Objetivos' }]}
        action={
          <Button
            variant="contained"
            onClick={() => navigate('/objetivos/nuevo')}
            startIcon={<Iconify icon={resolveIcon('plus')} />}
          >
            Nuevo objetivo
          </Button>
        }
        sx={{ mb: 3 }}
      />

      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Definí metas de ahorro y registrá aportes para ver tu progreso.
      </Typography>

      <Stack
        direction="row"
        sx={{
          mb: 3,
          gap: 2,
          alignItems: 'center',
          flexWrap: 'wrap',
        }}
      >
        <FormControlLabel
          control={
            <Switch
              checked={includeArchived}
              onChange={(event) => setIncludeArchived(event.target.checked)}
            />
          }
          label="Incluir archivados"
        />
      </Stack>

      {renderContent()}

      <AddContributionDialog
        open={!!goalForContribution}
        goal={goalForContribution}
        onClose={() => setGoalForContribution(null)}
      />
    </DashboardContent>
  );
}
