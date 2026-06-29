import { useEffect, useRef, useState } from 'react';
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

import ColorPicker from '@/features/cuentas/components/ColorPicker';
import IconPicker from '@/features/cuentas/components/IconPicker';
import {
  ACCOUNT_TYPE,
  ACCOUNT_TYPE_ICON,
  ACCOUNT_TYPE_LABEL,
  COMMON_CURRENCIES,
  DEFAULT_ACCOUNT_COLOR,
  DEFAULT_ACCOUNT_CURRENCY,
} from '@/features/cuentas/constants';
import { useAccount } from '@/features/cuentas/hooks/useAccount';
import { useCreateAccount } from '@/features/cuentas/hooks/useCreateAccount';
import { useUpdateAccount } from '@/features/cuentas/hooks/useUpdateAccount';
import { accountSchema } from '@/features/cuentas/schemas/accountSchema';

const DEFAULT_VALUES = {
  name: '',
  type: ACCOUNT_TYPE.BANK,
  currency: DEFAULT_ACCOUNT_CURRENCY,
  initial_balance: '0',
  credit_limit: '',
  statement_day: '',
  payment_due_day: '',
  icon: ACCOUNT_TYPE_ICON[ACCOUNT_TYPE.BANK],
  color: DEFAULT_ACCOUNT_COLOR,
};

/**
 * Mapea errores 400 del backend a errores de campo de RHF.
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
    'type',
    'currency',
    'initial_balance',
    'credit_limit',
    'statement_day',
    'payment_due_day',
    'icon',
    'color',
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
    generic = 'No se pudo guardar la cuenta. Intenta de nuevo.';
  }
  return { fieldErrors, generic };
};

/**
 * Formulario unificado de creación y edición de cuenta.
 *
 * Layout en 2 cards colapsables (patrón Minimals):
 * - **Detalle**: nombre, tipo, moneda, saldo inicial.
 * - **Apariencia**: icono, color.
 *
 * @returns {JSX.Element} Página.
 */
export default function AccountFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const { data: account, isLoading: isLoadingDetail } = useAccount(id);
  const createAccount = useCreateAccount();
  const updateAccount = useUpdateAccount();

  const [genericError, setGenericError] = useState(null);

  const openDetail = useBoolean(true);
  const openAppearance = useBoolean(true);

  const methods = useForm({
    resolver: yupResolver(accountSchema),
    defaultValues: DEFAULT_VALUES,
  });

  const {
    control,
    handleSubmit,
    reset,
    setError,
    setValue,
    watch,
    formState: { isSubmitting },
  } = methods;

  // Carga inicial al editar
  useEffect(() => {
    if (isEdit && account) {
      reset({
        name: account.name,
        type: account.type,
        currency: account.currency,
        initial_balance: account.initial_balance,
        credit_limit: account.credit_limit ?? '',
        statement_day: account.statement_day ?? '',
        payment_due_day: account.payment_due_day ?? '',
        icon: account.icon || ACCOUNT_TYPE_ICON[account.type],
        color: account.color || DEFAULT_ACCOUNT_COLOR,
      });
    }
  }, [isEdit, account, reset]);

  // Sugerencia de icono al cambiar el TYPE (solo al crear). Usamos un
  // ref para acordarnos del último type que sugerimos: así, una vez
  // que el usuario elige manualmente un icono (incluso si coincide con
  // uno de los "sugeridos por tipo"), respetamos su elección y no se
  // la pisamos cuando vuelva a renderizar el form.
  const watchedType = watch('type');
  const isCredit = watchedType === ACCOUNT_TYPE.CREDIT;
  const lastAutoSuggestedType = useRef(null);
  useEffect(() => {
    if (isEdit) return;
    if (lastAutoSuggestedType.current === watchedType) return;
    lastAutoSuggestedType.current = watchedType;
    const suggested = ACCOUNT_TYPE_ICON[watchedType];
    if (suggested) setValue('icon', suggested);
  }, [watchedType, isEdit, setValue]);

  const onSubmit = handleSubmit((values) => {
    setGenericError(null);
    const onSuccess = () => {
      toast.success(isEdit ? 'Cuenta actualizada.' : 'Cuenta creada.');
      navigate('/cuentas');
    };
    const onError = (error) => {
      const { fieldErrors, generic } = parseBackendError(error);
      Object.entries(fieldErrors).forEach(([field, message]) =>
        setError(field, { type: 'server', message }),
      );
      if (generic) setGenericError(generic);
    };

    const payload =
      values.type === ACCOUNT_TYPE.CREDIT
        ? values
        : {
            ...values,
            credit_limit: null,
            statement_day: null,
            payment_due_day: null,
          };

    if (isEdit) {
      updateAccount.mutate({ id, payload }, { onSuccess, onError });
    } else {
      createAccount.mutate(payload, { onSuccess, onError });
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
    isSubmitting || createAccount.isPending || updateAccount.isPending;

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
        heading={isEdit ? 'Editar cuenta' : 'Nueva cuenta'}
        links={[
          { name: 'Inicio', href: paths.dashboard.root },
          { name: 'Cuentas', href: '/cuentas' },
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

          {/* Detalle */}
          <Card>
            <CardHeader
              title="Detalle de la cuenta"
              subheader="Nombre, tipo, moneda y saldo o deuda inicial"
              action={renderCollapseButton(openDetail.value, openDetail.onToggle)}
              sx={{ mb: 3 }}
            />
            <Collapse in={openDetail.value}>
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
                    <Field.Text name="name" placeholder="Ej. Cuenta sueldo" />
                  </Stack>

                  <Stack spacing={1.5}>
                    <Typography variant="subtitle2">Tipo</Typography>
                    <Controller
                      name="type"
                      control={control}
                      render={({ field, fieldState: { error } }) => (
                        <TextField
                          {...field}
                          select
                          error={!!error}
                          helperText={error?.message}
                        >
                          {Object.values(ACCOUNT_TYPE).map((type) => (
                            <MenuItem key={type} value={type}>
                              {ACCOUNT_TYPE_LABEL[type]}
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
                    gap: 2,
                    gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
                  }}
                >
                  <Stack spacing={1.5}>
                    <Typography variant="subtitle2">Moneda</Typography>
                    <Controller
                      name="currency"
                      control={control}
                      render={({ field, fieldState: { error } }) => (
                        <TextField
                          {...field}
                          select
                          error={!!error}
                          helperText={error?.message ?? 'ISO 4217 (3 letras)'}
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

                  <Stack spacing={1.5}>
                    <Typography variant="subtitle2">
                      {isCredit ? 'Deuda inicial' : 'Saldo inicial'}
                    </Typography>
                    <Field.Text
                      name="initial_balance"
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
                      helperText={
                        isCredit
                          ? 'En tarjetas representa deuda ya consumida.'
                          : isEdit
                            ? 'Al cambiarlo se recalcula el saldo actual.'
                            : 'El saldo actual arranca igual al inicial.'
                      }
                    />
                  </Stack>
                </Box>

                {isCredit && (
                  <Box
                    sx={{
                      display: 'grid',
                      gap: 2,
                      gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr 1fr' },
                    }}
                  >
                    <Stack spacing={1.5}>
                      <Typography variant="subtitle2">Línea de crédito</Typography>
                      <Field.Text
                        name="credit_limit"
                        placeholder="5000.00"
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
                      <Typography variant="subtitle2">Día de cierre</Typography>
                      <Field.Text
                        name="statement_day"
                        type="number"
                        placeholder="20"
                        helperText="Día del mes en que cierra el ciclo."
                      />
                    </Stack>

                    <Stack spacing={1.5}>
                      <Typography variant="subtitle2">Día de pago</Typography>
                      <Field.Text
                        name="payment_due_day"
                        type="number"
                        placeholder="5"
                        helperText="Fecha límite de pago mensual."
                      />
                    </Stack>
                  </Box>
                )}
              </Stack>
            </Collapse>
          </Card>

          {/* Apariencia */}
          <Card>
            <CardHeader
              title="Apariencia"
              subheader="Elegí un icono y color para identificar la cuenta"
              action={renderCollapseButton(
                openAppearance.value,
                openAppearance.onToggle,
              )}
              sx={{ mb: 3 }}
            />
            <Collapse in={openAppearance.value}>
              <Divider />
              <Stack spacing={3} sx={{ p: 3 }}>
                <IconPicker name="icon" />
                <ColorPicker name="color" />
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
              onClick={() => navigate('/cuentas')}
              disabled={isPending}
            >
              Cancelar
            </Button>
            <Button type="submit" variant="contained" size="large" loading={isPending}>
              {isEdit ? 'Guardar cambios' : 'Crear cuenta'}
            </Button>
          </Box>
        </Stack>
      </Form>
    </DashboardContent>
  );
}
