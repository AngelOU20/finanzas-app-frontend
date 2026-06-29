import dayjs from "dayjs";
import { useEffect, useMemo, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useBoolean } from "minimal-shared/hooks";
import { useNavigate, useParams } from "react-router";
import { yupResolver } from "@hookform/resolvers/yup";

import {
  Alert,
  Box,
  Button,
  Card,
  CardHeader,
  CircularProgress,
  Collapse,
  Divider,
  FormControlLabel,
  IconButton,
  InputAdornment,
  MenuItem,
  Stack,
  Switch,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from "@mui/material";

import { CustomBreadcrumbs } from "@/components/custom-breadcrumbs";
import { Form, Field } from "@/components/hook-form";
import { Iconify } from "@/components/iconify";
import { DashboardContent } from "@/layouts/dashboard";
import { paths } from "@/routes/paths";
import { toast } from "@/components/snackbar";
import { resolveIcon } from "@/icons/registry";

import { useAccounts } from "@/features/cuentas/hooks/useAccounts";
import { formatBalance } from "@/features/cuentas/utils";
import { useCategories } from "@/features/categorias/hooks/useCategories";
import AccountBalancePreview from "@/features/transacciones/components/AccountBalancePreview";
import {
  MAX_TAGS_PER_TRANSACTION,
  TRANSACTION_KIND,
  TRANSACTION_KIND_LABEL,
} from "@/features/transacciones/constants";
import { useTransaction } from "@/features/transacciones/hooks/useTransaction";
import { useCreateTransaction } from "@/features/transacciones/hooks/useCreateTransaction";
import { useUpdateTransaction } from "@/features/transacciones/hooks/useUpdateTransaction";
import { transactionSchema } from "@/features/transacciones/schemas/transactionSchema";
import { computeProjectedBalance } from "@/features/transacciones/utils";

/**
 * Sugerencias de tags comunes para finanzas — el usuario puede elegir
 * de la lista, o escribir uno propio gracias a `freeSolo`.
 */
const COMMON_TAGS = [
  "comida",
  "deducible",
  "educación",
  "familia",
  "hobby",
  "inversión",
  "ocio",
  "pago",
  "papá",
  "recurrente",
  "regalo",
  "salud",
  "streaming",
  "suscripción",
  "trabajo",
  "urgente",
  "viaje",
];

/**
 * Construye los valores default del form. Se llama al montar el
 * componente (no a nivel módulo) para que `date` siempre refleje el
 * día actual local del usuario, incluso si la app quedó abierta
 * pasada medianoche.
 *
 * @returns {object} Valores default.
 */
const getDefaultValues = () => ({
  kind: TRANSACTION_KIND.EXPENSE,
  amount: "",
  date: dayjs(),
  account: "",
  category: null,
  to_account: null,
  description: "",
  tags: [],
  is_hidden: false,
});

/**
 * Mapea errores 400 del backend a setError de RHF.
 *
 * @param {object} error - Error de axios.
 * @returns {{ fieldErrors: object, generic: string|null }}
 */
const parseBackendError = (error) => {
  const data = error?.response?.data;
  const fieldErrors = {};
  let generic = null;

  const KNOWN_FIELDS = [
    "kind",
    "amount",
    "date",
    "account",
    "category",
    "to_account",
    "description",
    "tags",
    "is_hidden",
  ];

  if (data && typeof data === "object" && !Array.isArray(data)) {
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
    generic = "No se pudo guardar la transacción. Intenta de nuevo.";
  }
  return { fieldErrors, generic };
};

/**
 * Formulario unificado de creación y edición de transacción.
 * La UI cambia según el `kind` seleccionado:
 *
 * - `INCOME`/`EXPENSE`: muestra Categoría + Cuenta destino.
 * - `TRANSFER`: muestra Cuenta origen + Cuenta destino. Filtra ambas
 *   por la misma moneda (validación del backend).
 *
 * @returns {JSX.Element} Página de formulario.
 */
export default function TransactionFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const { data: transaction, isLoading: isLoadingDetail } = useTransaction(id);
  const { data: accounts } = useAccounts();
  const { data: categories } = useCategories();

  const createTransaction = useCreateTransaction();
  const updateTransaction = useUpdateTransaction();

  const [genericError, setGenericError] = useState(null);

  // Estados de colapso de cada card (default todos abiertos)
  const openDetail = useBoolean(true);
  const openRouting = useBoolean(true);
  const openAdditional = useBoolean(true);

  const methods = useForm({
    resolver: yupResolver(transactionSchema),
    defaultValues: getDefaultValues(),
  });

  const {
    control,
    handleSubmit,
    reset,
    setError,
    watch,
    setValue,
    formState: { isSubmitting },
  } = methods;

  // Cargar valores reales al editar
  useEffect(() => {
    if (isEdit && transaction) {
      reset({
        kind: transaction.kind,
        amount: transaction.amount,
        date: transaction.date ? dayjs(transaction.date) : dayjs(),
        account: transaction.account?.id ?? "",
        category: transaction.category?.id ?? null,
        to_account: transaction.to_account?.id ?? null,
        description: transaction.description ?? "",
        tags: transaction.tags ?? [],
        is_hidden: transaction.is_hidden ?? false,
      });
    }
  }, [isEdit, transaction, reset]);

  const watchedKind = watch("kind");
  const watchedAccount = watch("account");
  const watchedAmount = watch("amount");
  const watchedToAccount = watch("to_account");
  const isTransfer = watchedKind === TRANSACTION_KIND.TRANSFER;

  // Cuando cambia el kind, limpiar campos que ya no aplican
  useEffect(() => {
    if (isTransfer) {
      setValue("category", null);
    } else {
      setValue("to_account", null);
    }
  }, [isTransfer, setValue]);

  // Categorías filtradas por kind (solo para INCOME/EXPENSE)
  const filteredCategories = useMemo(() => {
    if (isTransfer) return [];
    return (categories ?? []).filter((c) => c.kind === watchedKind);
  }, [categories, watchedKind, isTransfer]);

  // Cuentas destino (solo en TRANSFER): misma moneda que origen, ≠ origen
  const sourceAccount = useMemo(
    () => (accounts ?? []).find((a) => a.id === Number(watchedAccount)),
    [accounts, watchedAccount],
  );

  const availableToAccounts = useMemo(() => {
    if (!isTransfer || !sourceAccount) return [];
    return (accounts ?? []).filter(
      (a) => a.id !== sourceAccount.id && a.currency === sourceAccount.currency,
    );
  }, [accounts, sourceAccount, isTransfer]);

  // Cuenta destino seleccionada (solo TRANSFER) para mostrar preview
  const destinationAccount = useMemo(
    () => (accounts ?? []).find((a) => a.id === Number(watchedToAccount)),
    [accounts, watchedToAccount],
  );

  const onSubmit = handleSubmit((values) => {
    setGenericError(null);

    // El backend espera `date` en formato YYYY-MM-DD (Django DateField).
    // El form lo maneja como dayjs internamente; formateamos al enviar.
    const formattedDate = dayjs.isDayjs(values.date)
      ? values.date.format("YYYY-MM-DD")
      : dayjs(values.date).format("YYYY-MM-DD");

    // Limpiar campos null antes de enviar (el backend valida cruzado)
    const payload = {
      kind: values.kind,
      amount: values.amount,
      date: formattedDate,
      account: values.account,
      description: values.description,
      tags: values.tags,
      is_hidden: values.is_hidden,
    };
    if (isTransfer) {
      payload.to_account = values.to_account;
      payload.category = null;
    } else {
      payload.category = values.category;
      payload.to_account = null;
    }

    const onSuccess = () => {
      // En create computamos los saldos proyectados client-side y los
      // metemos en el toast para feedback inmediato. El backend ya
      // actualizó atómicamente `current_balance`; la invalidación del
      // hook hará re-fetch para mantener todo consistente.
      let message = isEdit ? "Transacción actualizada." : "Transacción creada.";
      if (!isEdit) {
        const parts = [];
        if (sourceAccount) {
          const projected = computeProjectedBalance(
            sourceAccount,
            values.amount,
            values.kind,
            "source",
          );
          parts.push(
            `${sourceAccount.name}: ${formatBalance(projected.next, sourceAccount.currency)}`,
          );
        }
        if (isTransfer && destinationAccount) {
          const projected = computeProjectedBalance(
            destinationAccount,
            values.amount,
            values.kind,
            "destination",
          );
          parts.push(
            `${destinationAccount.name}: ${formatBalance(projected.next, destinationAccount.currency)}`,
          );
        }
        if (parts.length) {
          message += ` Nuevo saldo · ${parts.join(" · ")}`;
        }
      }
      toast.success(message);
      navigate("/transacciones");
    };
    const onError = (error) => {
      const { fieldErrors, generic } = parseBackendError(error);
      Object.entries(fieldErrors).forEach(([field, message]) =>
        setError(field, { type: "server", message }),
      );
      if (generic) setGenericError(generic);
    };

    if (isEdit) {
      updateTransaction.mutate({ id, payload }, { onSuccess, onError });
    } else {
      createTransaction.mutate(payload, { onSuccess, onError });
    }
  });

  if (isEdit && isLoadingDetail) {
    return (
      <DashboardContent>
        <Stack sx={{ alignItems: "center", py: 8 }}>
          <CircularProgress />
        </Stack>
      </DashboardContent>
    );
  }

  const isPending =
    isSubmitting || createTransaction.isPending || updateTransaction.isPending;

  /**
   * Botón chevron a la derecha del CardHeader que toggle el Collapse.
   *
   * @param {boolean} open - Estado actual.
   * @param {Function} onToggle - Toggle handler.
   * @returns {JSX.Element} IconButton.
   */
  const renderCollapseButton = (open, onToggle) => (
    <IconButton onClick={onToggle}>
      <Iconify
        icon={
          open ? "eva:arrow-ios-downward-fill" : "eva:arrow-ios-forward-fill"
        }
      />
    </IconButton>
  );

  const renderDetail = () => (
    <Card>
      <CardHeader
        title="Detalle"
        subheader="Tipo de movimiento, monto y fecha"
        action={renderCollapseButton(openDetail.value, openDetail.onToggle)}
        sx={{ mb: 3 }}
      />
      <Collapse in={openDetail.value}>
        <Divider />
        <Stack spacing={3} sx={{ p: 3 }}>
          <Stack spacing={1.5}>
            <Typography variant="subtitle2">Tipo</Typography>
            <Controller
              name="kind"
              control={control}
              render={({ field }) => (
                <ToggleButtonGroup
                  {...field}
                  exclusive
                  onChange={(_event, newKind) => {
                    if (newKind) field.onChange(newKind);
                  }}
                  fullWidth
                  sx={{
                    "& .MuiToggleButton-root": {
                      gap: 1,
                      py: 1.5,
                      textTransform: "none",
                      fontWeight: 500,
                    },
                  }}
                >
                  <ToggleButton value={TRANSACTION_KIND.EXPENSE} color="error">
                    <Iconify icon={resolveIcon("arrow-down")} width={20} />
                    {TRANSACTION_KIND_LABEL[TRANSACTION_KIND.EXPENSE]}
                  </ToggleButton>
                  <ToggleButton value={TRANSACTION_KIND.INCOME} color="success">
                    <Iconify icon={resolveIcon("arrow-up")} width={20} />
                    {TRANSACTION_KIND_LABEL[TRANSACTION_KIND.INCOME]}
                  </ToggleButton>
                  <ToggleButton value={TRANSACTION_KIND.TRANSFER} color="info">
                    <Iconify icon={resolveIcon("archive")} width={20} />
                    {TRANSACTION_KIND_LABEL[TRANSACTION_KIND.TRANSFER]}
                  </ToggleButton>
                </ToggleButtonGroup>
              )}
            />
          </Stack>

          <Box
            sx={{
              display: "grid",
              gap: 2,
              gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
            }}
          >
            <Stack spacing={1.5}>
              <Typography variant="subtitle2">Monto</Typography>
              <Field.Text
                name="amount"
                placeholder="0.00"
                slotProps={{
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <Box component="span" sx={{ color: "text.disabled" }}>
                          $
                        </Box>
                      </InputAdornment>
                    ),
                  },
                }}
              />
            </Stack>

            <Stack spacing={1.5}>
              <Typography variant="subtitle2">Fecha</Typography>
              <Field.DatePicker
                name="date"
                format="DD/MM/YYYY"
                slotProps={{ textField: { fullWidth: true } }}
              />
            </Stack>
          </Box>
        </Stack>
      </Collapse>
    </Card>
  );

  const renderRouting = () => (
    <Card>
      <CardHeader
        title={isTransfer ? "Cuentas" : "Cuenta y categoría"}
        subheader={
          isTransfer
            ? "Cuenta origen y destino de la transferencia"
            : "Dónde se registra y qué tipo de movimiento es"
        }
        action={renderCollapseButton(openRouting.value, openRouting.onToggle)}
        sx={{ mb: 3 }}
      />
      <Collapse in={openRouting.value}>
        <Divider />
        <Stack spacing={3} sx={{ p: 3 }}>
          <Box
            sx={{
              display: "grid",
              gap: 2,
              gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
            }}
          >
            <Stack spacing={1.5}>
              <Typography variant="subtitle2">
                {isTransfer ? "Cuenta origen" : "Cuenta"}
              </Typography>
              <Controller
                name="account"
                control={control}
                render={({ field, fieldState: { error } }) => (
                  <TextField
                    {...field}
                    select
                    error={!!error}
                    helperText={error?.message}
                  >
                    {(accounts ?? []).map((account) => (
                      <MenuItem key={account.id} value={account.id}>
                        {account.name} ({account.currency})
                      </MenuItem>
                    ))}
                  </TextField>
                )}
              />
              {sourceAccount && (
                <AccountBalancePreview
                  account={sourceAccount}
                  amount={watchedAmount}
                  kind={watchedKind}
                  role="source"
                />
              )}
            </Stack>

            <Stack spacing={1.5}>
              <Typography variant="subtitle2">
                {isTransfer ? "Cuenta destino" : "Categoría"}
              </Typography>
              {isTransfer ? (
                <>
                  <Controller
                    name="to_account"
                    control={control}
                    render={({ field, fieldState: { error } }) => (
                      <TextField
                        {...field}
                        value={field.value ?? ""}
                        select
                        error={!!error}
                        helperText={
                          error?.message ??
                          (sourceAccount
                            ? `Solo cuentas en ${sourceAccount.currency}`
                            : "Elegí primero la cuenta origen")
                        }
                        disabled={!sourceAccount}
                      >
                        {availableToAccounts.length === 0 && (
                          <MenuItem disabled value="">
                            No hay cuentas compatibles
                          </MenuItem>
                        )}
                        {availableToAccounts.map((account) => (
                          <MenuItem key={account.id} value={account.id}>
                            {account.name} ({account.currency})
                          </MenuItem>
                        ))}
                      </TextField>
                    )}
                  />
                  {destinationAccount && (
                    <AccountBalancePreview
                      account={destinationAccount}
                      amount={watchedAmount}
                      kind={watchedKind}
                      role="destination"
                    />
                  )}
                </>
              ) : (
                <Controller
                  name="category"
                  control={control}
                  render={({ field, fieldState: { error } }) => (
                    <TextField
                      {...field}
                      value={field.value ?? ""}
                      select
                      error={!!error}
                      helperText={error?.message}
                    >
                      {filteredCategories.length === 0 && (
                        <MenuItem disabled value="">
                          No hay categorías de este tipo
                        </MenuItem>
                      )}
                      {filteredCategories.map((category) => (
                        <MenuItem key={category.id} value={category.id}>
                          {category.name}
                        </MenuItem>
                      ))}
                    </TextField>
                  )}
                />
              )}
            </Stack>
          </Box>
        </Stack>
      </Collapse>
    </Card>
  );

  const renderAdditional = () => (
    <Card>
      <CardHeader
        title="Información adicional"
        subheader="Descripción y etiquetas"
        action={renderCollapseButton(
          openAdditional.value,
          openAdditional.onToggle,
        )}
        sx={{ mb: 3 }}
      />
      <Collapse in={openAdditional.value}>
        <Divider />
        <Stack spacing={3} sx={{ p: 3 }}>
          <Stack spacing={1.5}>
            <Typography variant="subtitle2">Descripción</Typography>
            <Field.Text
              name="description"
              placeholder="Ej. Almuerzo con cliente"
              multiline
              rows={3}
            />
          </Stack>

          <Stack spacing={1.5}>
            <Typography variant="subtitle2">Etiquetas</Typography>
            <Field.Autocomplete
              name="tags"
              placeholder="+ Etiqueta"
              multiple
              freeSolo
              disableCloseOnSelect
              options={COMMON_TAGS}
              getOptionLabel={(option) => option}
              slotProps={{ chip: { color: "info" } }}
              helperText={`Elegí de la lista o tipeá la tuya · máx. ${MAX_TAGS_PER_TRANSACTION} etiquetas`}
            />
          </Stack>

          <Stack spacing={1}>
            <Typography variant="subtitle2">Visibilidad</Typography>
            <Controller
              name="is_hidden"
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
                      ? "Oculta del listado principal"
                      : "Visible en el listado"
                  }
                />
              )}
            />
            <Typography variant="caption" color="text.secondary">
              La transacción seguirá afectando saldos de cuenta y consumo de
              presupuestos — solo no aparecerá en la tabla principal salvo que
              actives &quot;Incluir ocultas&quot; en los filtros.
            </Typography>
          </Stack>
        </Stack>
      </Collapse>
    </Card>
  );

  const renderActions = () => (
    <Box
      sx={{
        display: "flex",
        flexWrap: "wrap",
        alignItems: "center",
        justifyContent: "flex-end",
        gap: 1.5,
      }}
    >
      <Button
        type="button"
        variant="outlined"
        color="inherit"
        size="large"
        onClick={() => navigate("/transacciones")}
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
        {isEdit ? "Guardar cambios" : "Crear transacción"}
      </Button>
    </Box>
  );

  return (
    <DashboardContent>
      <CustomBreadcrumbs
        heading={isEdit ? "Editar transacción" : "Nueva transacción"}
        links={[
          { name: "Inicio", href: paths.dashboard.root },
          { name: "Transacciones", href: "/transacciones" },
          { name: isEdit ? "Editar" : "Nueva" },
        ]}
        sx={{ mb: 3 }}
      />

      <Form methods={methods} onSubmit={onSubmit}>
        <Stack
          spacing={{ xs: 3, md: 5 }}
          sx={{ mx: "auto", maxWidth: { xs: 720, xl: 880 } }}
        >
          {genericError && (
            <Alert severity="error" onClose={() => setGenericError(null)}>
              {genericError}
            </Alert>
          )}

          {renderDetail()}
          {renderRouting()}
          {renderAdditional()}
          {renderActions()}
        </Stack>
      </Form>
    </DashboardContent>
  );
}
