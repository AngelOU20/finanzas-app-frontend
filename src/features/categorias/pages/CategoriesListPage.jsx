import { useState } from 'react';
import { useNavigate } from 'react-router';

import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Stack,
  Tab,
  Tabs,
  Typography,
} from '@mui/material';

import { Iconify } from '@/components/iconify';
import { resolveIcon } from '@/icons/registry';
import { CustomBreadcrumbs } from '@/components/custom-breadcrumbs';
import { DashboardContent } from '@/layouts/dashboard';
import { paths } from '@/routes/paths';
import CategoryCard from '@/features/categorias/components/CategoryCard';
import ConfirmDeleteDialog from '@/features/categorias/components/ConfirmDeleteDialog';
import { CATEGORY_KIND } from '@/features/categorias/constants';
import { useCategories } from '@/features/categorias/hooks/useCategories';
import { useDeleteCategory } from '@/features/categorias/hooks/useDeleteCategory';

/**
 * Listado de categorías separadas por tipo (Gastos / Ingresos) en
 * pestañas. Cada card permite editar o eliminar. Botón "Nueva
 * categoría" arriba a la derecha.
 *
 * @returns {JSX.Element} Página de listado.
 */
export default function CategoriesListPage() {
  const navigate = useNavigate();
  const [kind, setKind] = useState(CATEGORY_KIND.EXPENSE);
  const [toDelete, setToDelete] = useState(null);

  const { data: categories, isLoading, error } = useCategories({ kind });
  const deleteCategory = useDeleteCategory();

  const handleConfirmDelete = () => {
    if (!toDelete) return;
    deleteCategory.mutate(toDelete.id, {
      onSettled: () => setToDelete(null),
    });
  };

  const renderContent = () => {
    if (isLoading) {
      return (
        <Stack sx={{ alignItems: 'center', py: 6 }}>
          <CircularProgress />
        </Stack>
      );
    }
    if (error) {
      return (
        <Alert severity="error">
          No se pudieron cargar las categorías. Intenta de nuevo en un momento.
        </Alert>
      );
    }
    if (!categories?.length) {
      return (
        <Stack sx={{ alignItems: 'center', py: 6, gap: 1 }}>
          <Typography variant="body2" color="text.secondary">
            No hay categorías {kind === CATEGORY_KIND.INCOME ? 'de ingreso' : 'de gasto'} todavía.
          </Typography>
          <Button
            variant="text"
            onClick={() => navigate('/categorias/nueva')}
            startIcon={<Iconify icon={resolveIcon('plus')} />}
          >
            Crear la primera
          </Button>
        </Stack>
      );
    }

    return (
      <Box
        sx={{
          display: 'grid',
          gap: 2,
          gridTemplateColumns: {
            xs: '1fr',
            sm: 'repeat(2, 1fr)',
            md: 'repeat(3, 1fr)',
          },
        }}
      >
        {categories.map((category) => (
          <CategoryCard
            key={category.id}
            category={category}
            onEdit={() => navigate(`/categorias/${category.id}/editar`)}
            onDelete={() => setToDelete(category)}
          />
        ))}
      </Box>
    );
  };

  return (
    <DashboardContent>
      <CustomBreadcrumbs
        heading="Categorías"
        links={[{ name: 'Inicio', href: paths.dashboard.root }, { name: 'Categorías' }]}
        action={
          <Button
            variant="contained"
            onClick={() => navigate('/categorias/nueva')}
            startIcon={<Iconify icon={resolveIcon('plus')} />}
          >
            Nueva categoría
          </Button>
        }
        sx={{ mb: 3 }}
      />

      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Organiza tus ingresos y gastos en categorías para visualizarlos mejor.
      </Typography>

      <Tabs
        value={kind}
        onChange={(_event, newKind) => setKind(newKind)}
        sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}
      >
        <Tab value={CATEGORY_KIND.EXPENSE} label="Gastos" />
        <Tab value={CATEGORY_KIND.INCOME} label="Ingresos" />
      </Tabs>

      {renderContent()}

      <ConfirmDeleteDialog
        open={Boolean(toDelete)}
        title="Eliminar categoría"
        description={
          toDelete
            ? `¿Seguro que querés eliminar "${toDelete.name}"? Esta acción no se puede deshacer.`
            : ''
        }
        loading={deleteCategory.isPending}
        onConfirm={handleConfirmDelete}
        onClose={() => setToDelete(null)}
      />
    </DashboardContent>
  );
}
