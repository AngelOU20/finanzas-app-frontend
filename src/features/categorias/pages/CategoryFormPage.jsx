import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useNavigate, useParams } from 'react-router';
import { yupResolver } from '@hookform/resolvers/yup';

import {
  Alert,
  Box,
  Button,
  Card,
  CardHeader,
  CircularProgress,
  Divider,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material';

import { CustomBreadcrumbs } from '@/components/custom-breadcrumbs';
import { Form, Field } from '@/components/hook-form';
import { DashboardContent } from '@/layouts/dashboard';
import { paths } from '@/routes/paths';

import ColorPicker from '@/features/categorias/components/ColorPicker';
import IconPicker from '@/features/categorias/components/IconPicker';
import {
  CATEGORY_KIND,
  CATEGORY_KIND_LABEL,
  DEFAULT_CATEGORY_COLOR,
  DEFAULT_CATEGORY_ICON,
} from '@/features/categorias/constants';
import { useCategory } from '@/features/categorias/hooks/useCategory';
import { useCreateCategory } from '@/features/categorias/hooks/useCreateCategory';
import { useUpdateCategory } from '@/features/categorias/hooks/useUpdateCategory';
import { categorySchema } from '@/features/categorias/schemas/categorySchema';

const DEFAULT_VALUES = {
  name: '',
  kind: CATEGORY_KIND.EXPENSE,
  icon: DEFAULT_CATEGORY_ICON,
  color: DEFAULT_CATEGORY_COLOR,
};

/**
 * Parsea un error 400 del backend en errores de campo + mensaje general.
 *
 * @param {object} error - Error de axios.
 * @returns {{ fieldErrors: object, generic: string|null }}
 */
const parseBackendError = (error) => {
  const data = error?.response?.data;
  const fieldErrors = {};
  let generic = null;

  if (data && typeof data === 'object' && !Array.isArray(data)) {
    Object.entries(data).forEach(([field, value]) => {
      const message = Array.isArray(value) ? value[0] : String(value);
      if (['name', 'kind', 'icon', 'color'].includes(field)) {
        fieldErrors[field] = message;
      } else if (!generic) {
        generic = message;
      }
    });
  }

  if (!Object.keys(fieldErrors).length && !generic) {
    generic = 'No se pudo guardar la categoría. Intenta de nuevo.';
  }
  return { fieldErrors, generic };
};

/**
 * Formulario unificado de creación y edición de categoría.
 *
 * Layout: 1 sola card con `CardHeader` + labels `subtitle2` arriba de
 * cada field. Centrado con `maxWidth: { xs: 720, xl: 880 }`, igual que
 * el resto de los forms (Presupuesto, Transacción, Objetivo).
 *
 * @returns {JSX.Element} Página.
 */
export default function CategoryFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const { data: category, isLoading: isLoadingDetail } = useCategory(id);
  const createCategory = useCreateCategory();
  const updateCategory = useUpdateCategory();

  const [genericError, setGenericError] = useState(null);

  const methods = useForm({
    resolver: yupResolver(categorySchema),
    defaultValues: DEFAULT_VALUES,
  });

  const {
    handleSubmit,
    reset,
    setError,
    control,
    formState: { isSubmitting },
  } = methods;

  useEffect(() => {
    if (isEdit && category) {
      reset({
        name: category.name,
        kind: category.kind,
        icon: category.icon,
        color: category.color,
      });
    }
  }, [isEdit, category, reset]);

  const onSubmit = handleSubmit((values) => {
    setGenericError(null);
    const onSuccess = () => navigate('/categorias');
    const onError = (error) => {
      const { fieldErrors, generic } = parseBackendError(error);
      Object.entries(fieldErrors).forEach(([field, message]) =>
        setError(field, { type: 'server', message }),
      );
      if (generic) setGenericError(generic);
    };

    if (isEdit) {
      updateCategory.mutate({ id, payload: values }, { onSuccess, onError });
    } else {
      createCategory.mutate(values, { onSuccess, onError });
    }
  });

  if (isEdit && isLoadingDetail) {
    return (
      <DashboardContent>
        <Stack sx={{ alignItems: 'center', py: 8 }}>
          <CircularProgress />
        </Stack>
      </DashboardContent>
    );
  }

  const isPending =
    isSubmitting || createCategory.isPending || updateCategory.isPending;

  return (
    <DashboardContent>
      <CustomBreadcrumbs
        heading={isEdit ? 'Editar categoría' : 'Nueva categoría'}
        links={[
          { name: 'Inicio', href: paths.dashboard.root },
          { name: 'Categorías', href: '/categorias' },
          { name: isEdit ? 'Editar' : 'Nueva' },
        ]}
        sx={{ mb: 3 }}
      />

      <Form methods={methods} onSubmit={onSubmit}>
        <Stack
          spacing={{ xs: 3, md: 5 }}
          sx={{ mx: 'auto', maxWidth: { xs: 720, xl: 880 } }}
        >
          {genericError && (
            <Alert severity="error" onClose={() => setGenericError(null)}>
              {genericError}
            </Alert>
          )}

          <Card>
            <CardHeader
              title="Detalle de la categoría"
              subheader="Nombre, tipo, icono y color"
              sx={{ mb: 3 }}
            />
            <Divider />
            <Stack spacing={3} sx={{ p: 3 }}>
              <Box
                sx={{
                  display: 'grid',
                  gap: 2,
                  gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
                }}
              >
                <Stack spacing={1.5}>
                  <Typography variant="subtitle2">Nombre</Typography>
                  <Field.Text name="name" placeholder="Ej. Comida" />
                </Stack>

                <Stack spacing={1.5}>
                  <Typography variant="subtitle2">Tipo</Typography>
                  <Controller
                    name="kind"
                    control={control}
                    render={({ field, fieldState: { error } }) => (
                      <TextField
                        {...field}
                        select
                        error={!!error}
                        helperText={error?.message}
                      >
                        {Object.values(CATEGORY_KIND).map((value) => (
                          <MenuItem key={value} value={value}>
                            {CATEGORY_KIND_LABEL[value]}
                          </MenuItem>
                        ))}
                      </TextField>
                    )}
                  />
                </Stack>
              </Box>

              <Box
                sx={{
                  display: 'grid',
                  gap: 3,
                  gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
                }}
              >
                <IconPicker name="icon" />
                <ColorPicker name="color" />
              </Box>
            </Stack>
          </Card>

          <Box
            sx={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'flex-end',
              gap: 1.5,
            }}
          >
            <Button
              type="button"
              variant="outlined"
              color="inherit"
              size="large"
              onClick={() => navigate('/categorias')}
              disabled={isPending}
            >
              Cancelar
            </Button>
            <Button type="submit" variant="contained" size="large" loading={isPending}>
              {isEdit ? 'Guardar cambios' : 'Crear categoría'}
            </Button>
          </Box>
        </Stack>
      </Form>
    </DashboardContent>
  );
}
