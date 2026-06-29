import { useEffect, useMemo, useState } from 'react';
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
  FormControlLabel,
  InputAdornment,
  MenuItem,
  Slider,
  Stack,
  Switch,
  TextField,
  Typography,
} from '@mui/material';

import { CustomBreadcrumbs } from '@/components/custom-breadcrumbs';
import { Form, Field } from '@/components/hook-form';
import { Iconify } from '@/components/iconify';
import { toast } from '@/components/snackbar';
import { DashboardContent } from '@/layouts/dashboard';
import { resolveIcon } from '@/icons/registry';
import { paths } from '@/routes/paths';

import { CATEGORY_KIND } from '@/features/categorias/constants';
import { useCategories } from '@/features/categorias/hooks/useCategories';
import { COMMON_CURRENCIES, DEFAULT_ACCOUNT_CURRENCY } from '@/features/cuentas/constants';
import {
  BUDGET_PERIOD,
  BUDGET_PERIOD_LABEL,
  DEFAULT_WARNING_THRESHOLD,
  MAX_WARNING_THRESHOLD,
  MIN_WARNING_THRESHOLD,
} from '@/features/presupuestos/constants';
import { useBudget } from '@/features/presupuestos/hooks/useBudget';
import { useCreateBudget } from '@/features/presupuestos/hooks/useCreateBudget';
import { useUpdateBudget } from '@/features/presupuestos/hooks/useUpdateBudget';
import { budgetSchema } from '@/features/presupuestos/schemas/budgetSchema';

/**
 * Mapea errores 400 del backend a `setError` de RHF.
 *
 * @param {object} error - Error de axios.
 * @returns {{ fieldErrors: object, generic: string|null }}
 */
const parseBackendError = (error) => {
  const data = error?.response?.data;
  const fieldErrors = {};
  let generic = null;

  const KNOWN_FIELDS = [
    'category',
    'amount',
    'currency',
    'period_type',
    'warning_threshold',
    'is_active',
  ];

  if (data && typeof data === 'object' && !Array.isArray(data)) {
    Object.entries(data).forEach(([field, value]) => {
      const message = Array.isArray(value) ? value[0] : String(value);
      if (KNOWN_FIELDS.includes(field)) {
        fieldErrors[field] = message;
      } else if (!generic) {
        generic = message;
      }
    });
  }

  if (!Object.keys(fieldErrors).length && !generic) {
    generic = 'No se pudo guardar el presupuesto. Intenta de nuevo.';
  }
  return { fieldErrors, generic };
};

const getDefaultValues = () => ({
  category: '',
  amount: '',
  currency: DEFAULT_ACCOUNT_CURRENCY,
  period_type: BUDGET_PERIOD.MONTHLY,
  warning_threshold: DEFAULT_WARNING_THRESHOLD,
  is_active: true,
});

/**
 * Formulario unificado de creación y edición de presupuesto.
 *
 * Estructura: una sola Card con todos los campos — el dominio es
 * simple (categoría + monto + threshold), no amerita colapsables.
 *
 * En modo edición:
 * - La categoría queda visible pero no editable (cambiar categoría
 *   sería conceptualmente un presupuesto distinto).
 * - El resto de campos sí se pueden editar.
 *
 * @returns {JSX.Element} Página.
 */
export default function BudgetFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const { data: budget, isLoading: isLoadingDetail } = useBudget(id);
  const { data: categories, isLoading: isLoadingCategories } = useCategories({
    kind: CATEGORY_KIND.EXPENSE,
  });

  const createBudget = useCreateBudget();
  const updateBudget = useUpdateBudget();

  const [genericError, setGenericError] = useState(null);

  const methods = useForm({
    resolver: yupResolver(budgetSchema),
    defaultValues: getDefaultValues(),
  });

  const {
    control,
    handleSubmit,
    reset,
    setError,
    watch,
    formState: { isSubmitting },
  } = methods;

  // Cargar valores reales al editar
  useEffect(() => {
    if (isEdit && budget) {
      reset({
        category: budget.category?.id ?? '',
        amount: budget.amount ?? '',
        currency: budget.currency ?? DEFAULT_ACCOUNT_CURRENCY,
        period_type: budget.period_type ?? BUDGET_PERIOD.MONTHLY,
        warning_threshold: budget.warning_threshold ?? DEFAULT_WARNING_THRESHOLD,
        is_active: budget.is_active ?? true,
      });
    }
  }, [isEdit, budget, reset]);

  // Categorías disponibles (siempre EXPENSE — el backend lo exige)
  const availableCategories = useMemo(() => categories ?? [], [categories]);
  const watchedCategory = watch('category');
  const watchedThreshold = watch('warning_threshold');

  const selectedCategory = useMemo(
    () => availableCategories.find((c) => c.id === Number(watchedCategory)),
    [availableCategories, watchedCategory],
  );

  const onSubmit = handleSubmit((values) => {
    setGenericError(null);

    const payload = {
      category: values.category,
      amount: values.amount,
      currency: values.currency,
      period_type: values.period_type,
      warning_threshold: values.warning_threshold,
      is_active: values.is_active,
    };

    const onSuccess = () => {
      toast.success(isEdit ? 'Presupuesto actualizado.' : 'Presupuesto creado.');
      navigate('/presupuestos');
    };

    const onError = (error) => {
      const { fieldErrors, generic } = parseBackendError(error);
      Object.entries(fieldErrors).forEach(([field, message]) =>
        setError(field, { type: 'server', message }),
      );
      if (generic) setGenericError(generic);
    };

    if (isEdit) {
      // En edit no enviamos category (no se puede cambiar; el backend
      // lo rechazaría por unique constraint si el usuario rompió la
      // UI). El payload PATCH solo lleva campos editables.
      delete payload.category;
      delete payload.period_type;
      updateBudget.mutate({ id, payload }, { onSuccess, onError });
    } else {
      createBudget.mutate(payload, { onSuccess, onError });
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
    isSubmitting || createBudget.isPending || updateBudget.isPending;

  return (
    <DashboardContent>
      <CustomBreadcrumbs
        heading={isEdit ? 'Editar presupuesto' : 'Nuevo presupuesto'}
        links={[
          { name: 'Inicio', href: paths.dashboard.root },
          { name: 'Presupuestos', href: '/presupuestos' },
          { name: isEdit ? 'Editar' : 'Nuevo' },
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
              title="Detalle del presupuesto"
              subheader="Definí la categoría, el límite y el umbral de aviso"
              sx={{ mb: 3 }}
            />
            <Divider />
            <Stack spacing={3} sx={{ p: 3 }}>
              <Stack spacing={1.5}>
                <Typography variant="subtitle2">Categoría</Typography>
                <Controller
                  name="category"
                  control={control}
                  render={({ field, fieldState: { error } }) => (
                    <TextField
                      {...field}
                      select
                      disabled={isEdit || isLoadingCategories}
                      error={!!error}
                      helperText={
                        error?.message ??
                        (isEdit
                          ? 'La categoría no se puede cambiar; eliminá este presupuesto y creá uno nuevo si necesitás cambiarla.'
                          : 'Solo se muestran categorías de gasto')
                      }
                    >
                      {availableCategories.length === 0 && !isLoadingCategories && (
                        <MenuItem disabled value="">
                          No tenés categorías de gasto. Creá una primero.
                        </MenuItem>
                      )}
                      {availableCategories.map((category) => (
                        <MenuItem key={category.id} value={category.id}>
                          {category.name}
                        </MenuItem>
                      ))}
                    </TextField>
                  )}
                />
                {selectedCategory && (
                  <Stack
                    direction="row"
                    sx={{ alignItems: 'center', gap: 1, color: 'text.secondary' }}
                  >
                    <Box
                      sx={{
                        width: 24,
                        height: 24,
                        borderRadius: 0.75,
                        display: 'grid',
                        placeItems: 'center',
                        color: selectedCategory.color || '#637381',
                        bgcolor: `${selectedCategory.color || '#637381'}1F`,
                      }}
                    >
                      <Iconify
                        icon={resolveIcon(selectedCategory.icon || 'tag')}
                        width={14}
                      />
                    </Box>
                    <Typography variant="caption">
                      Vas a limitar el gasto en{' '}
                      <strong>{selectedCategory.name}</strong>.
                    </Typography>
                  </Stack>
                )}
              </Stack>

              <Box
                sx={{
                  display: 'grid',
                  gap: 2,
                  gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
                }}
              >
                <Stack spacing={1.5}>
                  <Typography variant="subtitle2">Monto del límite</Typography>
                  <Field.Text
                    name="amount"
                    placeholder="0.00"
                    slotProps={{
                      input: {
                        startAdornment: (
                          <InputAdornment position="start">
                            <Box component="span" sx={{ color: 'text.disabled' }}>
                              $
                            </Box>
                          </InputAdornment>
                        ),
                      },
                    }}
                  />
                </Stack>

                <Stack spacing={1.5}>
                  <Typography variant="subtitle2">Moneda</Typography>
                  <Controller
                    name="currency"
                    control={control}
                    render={({ field, fieldState: { error } }) => (
                      <TextField
                        {...field}
                        select
                        disabled={isEdit}
                        error={!!error}
                        helperText={
                          error?.message ??
                          'Solo cuentan las transacciones en esta moneda'
                        }
                      >
                        {COMMON_CURRENCIES.map((c) => (
                          <MenuItem key={c.code} value={c.code}>
                            {c.label}
                          </MenuItem>
                        ))}
                      </TextField>
                    )}
                  />
                </Stack>
              </Box>

              <Stack spacing={1.5}>
                <Typography variant="subtitle2">Período</Typography>
                <Controller
                  name="period_type"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      select
                      disabled
                      helperText="Por ahora solo mensual. Próximamente: semanal y anual."
                    >
                      {Object.values(BUDGET_PERIOD).map((p) => (
                        <MenuItem key={p} value={p}>
                          {BUDGET_PERIOD_LABEL[p]}
                        </MenuItem>
                      ))}
                    </TextField>
                  )}
                />
              </Stack>

              <Stack spacing={1.5}>
                <Stack
                  direction="row"
                  sx={{ alignItems: 'center', justifyContent: 'space-between' }}
                >
                  <Typography variant="subtitle2">Umbral de aviso</Typography>
                  <Typography variant="subtitle2" color="warning.main">
                    {watchedThreshold}%
                  </Typography>
                </Stack>
                <Controller
                  name="warning_threshold"
                  control={control}
                  render={({ field, fieldState: { error } }) => (
                    <>
                      <Slider
                        {...field}
                        value={field.value ?? DEFAULT_WARNING_THRESHOLD}
                        min={MIN_WARNING_THRESHOLD}
                        max={MAX_WARNING_THRESHOLD}
                        step={1}
                        valueLabelDisplay="auto"
                        marks={[
                          { value: 50, label: '50%' },
                          { value: 75, label: '75%' },
                          { value: 90, label: '90%' },
                        ]}
                        color="warning"
                      />
                      <Typography
                        variant="caption"
                        color={error ? 'error.main' : 'text.secondary'}
                      >
                        {error?.message ??
                          'Cuando tu consumo llegue a este porcentaje, el presupuesto pasa a estado "Cerca del límite".'}
                      </Typography>
                    </>
                  )}
                />
              </Stack>

              {isEdit && (
                <Controller
                  name="is_active"
                  control={control}
                  render={({ field }) => (
                    <FormControlLabel
                      control={
                        <Switch
                          checked={field.value}
                          onChange={(event) => field.onChange(event.target.checked)}
                        />
                      }
                      label={
                        field.value
                          ? 'Presupuesto activo'
                          : 'Pausado (no aparece como advertencia pero queda en la lista)'
                      }
                    />
                  )}
                />
              )}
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
              onClick={() => navigate('/presupuestos')}
              disabled={isPending}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              variant="contained"
              size="large"
              loading={isPending}
            >
              {isEdit ? 'Guardar cambios' : 'Crear presupuesto'}
            </Button>
          </Box>
        </Stack>
      </Form>
    </DashboardContent>
  );
}
