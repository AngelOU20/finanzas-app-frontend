import dayjs from 'dayjs';
import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useBoolean } from 'minimal-shared/hooks';
import { useNavigate, useParams } from 'react-router';
import { yupResolver } from '@hookform/resolvers/yup';

import {
  Alert,
  Box,
  Button,
  Card,
  CardHeader,
  CircularProgress,
  Collapse,
  Divider,
  IconButton,
  InputAdornment,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material';

import { CustomBreadcrumbs } from '@/components/custom-breadcrumbs';
import { Form, Field } from '@/components/hook-form';
import { Iconify } from '@/components/iconify';
import { toast } from '@/components/snackbar';
import { DashboardContent } from '@/layouts/dashboard';
import { paths } from '@/routes/paths';

import { COMMON_CURRENCIES, DEFAULT_ACCOUNT_CURRENCY } from '@/features/cuentas/constants';
import { useAccounts } from '@/features/cuentas/hooks/useAccounts';
import GoalColorPicker from '@/features/objetivos/components/GoalColorPicker';
import GoalIconPicker from '@/features/objetivos/components/GoalIconPicker';
import {
  DEFAULT_GOAL_COLOR,
  DEFAULT_GOAL_ICON,
} from '@/features/objetivos/constants';
import { useCreateGoal } from '@/features/objetivos/hooks/useCreateGoal';
import { useGoal } from '@/features/objetivos/hooks/useGoal';
import { useUpdateGoal } from '@/features/objetivos/hooks/useUpdateGoal';
import { goalSchema } from '@/features/objetivos/schemas/goalSchema';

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
    'name',
    'description',
    'target_amount',
    'currency',
    'target_date',
    'icon',
    'color',
    'linked_account',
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
    generic = 'No se pudo guardar el objetivo. Intenta de nuevo.';
  }
  return { fieldErrors, generic };
};

const getDefaultValues = () => ({
  name: '',
  description: '',
  target_amount: '',
  currency: DEFAULT_ACCOUNT_CURRENCY,
  target_date: null,
  icon: DEFAULT_GOAL_ICON,
  color: DEFAULT_GOAL_COLOR,
  linked_account: null,
});

/**
 * Formulario unificado de creación y edición de objetivo.
 *
 * Layout en 2 cards colapsables (patrón Minimals):
 * - **Detalle**: nombre, descripción, icono, color.
 * - **Meta**: monto, moneda, fecha objetivo, cuenta vinculada.
 *
 * @returns {JSX.Element} Página.
 */
export default function GoalFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const { data: goal, isLoading: isLoadingDetail } = useGoal(id);
  const { data: accounts } = useAccounts();

  const createGoal = useCreateGoal();
  const updateGoal = useUpdateGoal();

  const [genericError, setGenericError] = useState(null);

  const openDetail = useBoolean(true);
  const openTarget = useBoolean(true);

  const methods = useForm({
    resolver: yupResolver(goalSchema),
    defaultValues: getDefaultValues(),
  });

  const {
    control,
    handleSubmit,
    reset,
    setError,
    formState: { isSubmitting },
  } = methods;

  // Cargar valores al editar
  useEffect(() => {
    if (isEdit && goal) {
      reset({
        name: goal.name ?? '',
        description: goal.description ?? '',
        target_amount: goal.target_amount ?? '',
        currency: goal.currency ?? DEFAULT_ACCOUNT_CURRENCY,
        target_date: goal.target_date ? dayjs(goal.target_date) : null,
        icon: goal.icon || DEFAULT_GOAL_ICON,
        color: goal.color || DEFAULT_GOAL_COLOR,
        linked_account: goal.linked_account?.id ?? null,
      });
    }
  }, [isEdit, goal, reset]);

  const onSubmit = handleSubmit((values) => {
    setGenericError(null);

    // El backend pide `target_date` como `YYYY-MM-DD` (o null).
    let formattedDate = null;
    if (values.target_date) {
      const d = dayjs.isDayjs(values.target_date)
        ? values.target_date
        : dayjs(values.target_date);
      formattedDate = d.isValid() ? d.format('YYYY-MM-DD') : null;
    }

    const payload = {
      name: values.name,
      description: values.description,
      target_amount: values.target_amount,
      currency: values.currency,
      target_date: formattedDate,
      icon: values.icon,
      color: values.color,
      linked_account: values.linked_account || null,
    };

    const onSuccess = () => {
      toast.success(isEdit ? 'Objetivo actualizado.' : 'Objetivo creado.');
      navigate('/objetivos');
    };

    const onError = (error) => {
      const { fieldErrors, generic } = parseBackendError(error);
      Object.entries(fieldErrors).forEach(([field, message]) =>
        setError(field, { type: 'server', message }),
      );
      if (generic) setGenericError(generic);
    };

    if (isEdit) {
      // En edit no permitimos cambiar moneda (los aportes ya están en
      // la moneda original; cambiar sería conceptualmente otro goal).
      delete payload.currency;
      updateGoal.mutate({ id, payload }, { onSuccess, onError });
    } else {
      createGoal.mutate(payload, { onSuccess, onError });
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
    isSubmitting || createGoal.isPending || updateGoal.isPending;

  const renderCollapseButton = (open, onToggle) => (
    <IconButton onClick={onToggle}>
      <Iconify
        icon={open ? 'eva:arrow-ios-downward-fill' : 'eva:arrow-ios-forward-fill'}
      />
    </IconButton>
  );

  return (
    <DashboardContent>
      <CustomBreadcrumbs
        heading={isEdit ? 'Editar objetivo' : 'Nuevo objetivo'}
        links={[
          { name: 'Inicio', href: paths.dashboard.root },
          { name: 'Objetivos', href: '/objetivos' },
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

          {/* Detalle */}
          <Card>
            <CardHeader
              title="Detalle"
              subheader="Nombre, descripción y apariencia del objetivo"
              action={renderCollapseButton(openDetail.value, openDetail.onToggle)}
              sx={{ mb: 3 }}
            />
            <Collapse in={openDetail.value}>
              <Divider />
              <Stack spacing={3} sx={{ p: 3 }}>
                <Stack spacing={1.5}>
                  <Typography variant="subtitle2">Nombre</Typography>
                  <Field.Text name="name" placeholder="Ej. Vacaciones a Cancún" />
                </Stack>

                <Stack spacing={1.5}>
                  <Typography variant="subtitle2">Descripción</Typography>
                  <Field.Text
                    name="description"
                    placeholder="Detalle del objetivo (opcional)"
                    multiline
                    rows={3}
                  />
                </Stack>

                <Box
                  sx={{
                    display: 'grid',
                    gap: 3,
                    gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
                  }}
                >
                  <GoalIconPicker name="icon" />
                  <GoalColorPicker name="color" />
                </Box>
              </Stack>
            </Collapse>
          </Card>

          {/* Meta */}
          <Card>
            <CardHeader
              title="Meta"
              subheader="Monto, moneda, fecha objetivo y cuenta vinculada"
              action={renderCollapseButton(openTarget.value, openTarget.onToggle)}
              sx={{ mb: 3 }}
            />
            <Collapse in={openTarget.value}>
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
                    <Typography variant="subtitle2">Monto objetivo</Typography>
                    <Field.Text
                      name="target_amount"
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
                            (isEdit
                              ? 'No se puede cambiar después de crear el objetivo'
                              : 'Los aportes se acumularán en esta moneda')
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
                  <Typography variant="subtitle2">Fecha objetivo (opcional)</Typography>
                  <Field.DatePicker
                    name="target_date"
                    format="DD/MM/YYYY"
                    slotProps={{
                      textField: {
                        fullWidth: true,
                        helperText:
                          'Si la indicás, calculamos cuánto te falta ahorrar por mes para llegar a tiempo.',
                      },
                    }}
                  />
                </Stack>

                <Stack spacing={1.5}>
                  <Typography variant="subtitle2">Cuenta vinculada (opcional)</Typography>
                  <Controller
                    name="linked_account"
                    control={control}
                    render={({ field, fieldState: { error } }) => (
                      <TextField
                        {...field}
                        value={field.value ?? ''}
                        select
                        onChange={(event) =>
                          field.onChange(
                            event.target.value === '' ? null : event.target.value,
                          )
                        }
                        error={!!error}
                        helperText={
                          error?.message ??
                          'Solo informativo: vincular una cuenta no sincroniza saldos.'
                        }
                      >
                        <MenuItem value="">Sin cuenta vinculada</MenuItem>
                        {(accounts ?? []).map((account) => (
                          <MenuItem key={account.id} value={account.id}>
                            {account.name} ({account.currency})
                          </MenuItem>
                        ))}
                      </TextField>
                    )}
                  />
                </Stack>
              </Stack>
            </Collapse>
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
              onClick={() => navigate('/objetivos')}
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
              {isEdit ? 'Guardar cambios' : 'Crear objetivo'}
            </Button>
          </Box>
        </Stack>
      </Form>
    </DashboardContent>
  );
}
