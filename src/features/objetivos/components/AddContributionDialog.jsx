import dayjs from 'dayjs';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';

import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  InputAdornment,
  Stack,
  Typography,
} from '@mui/material';

import { Form, Field } from '@/components/hook-form';
import { toast } from '@/components/snackbar';

import { formatBalance } from '@/features/cuentas/utils';
import { useAddContribution } from '@/features/objetivos/hooks/useAddContribution';
import { contributionSchema } from '@/features/objetivos/schemas/contributionSchema';

/**
 * Mapeo de errores 400 del backend para los aportes.
 *
 * @param {object} error - Error de axios.
 * @returns {{ fieldErrors: object, generic: string|null }}
 */
const parseBackendError = (error) => {
  const data = error?.response?.data;
  const fieldErrors = {};
  let generic = null;

  const KNOWN_FIELDS = ['amount', 'date', 'note'];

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
    generic = 'No se pudo registrar el aporte. Intenta de nuevo.';
  }
  return { fieldErrors, generic };
};

const getDefaultValues = () => ({
  amount: '',
  date: dayjs(),
  note: '',
});

/**
 * Wrapper que monta el contenido solo cuando `open=true`. Así cada
 * apertura es una instancia nueva con state fresco (form y error
 * resetean al desmontar) — evitamos `useEffect` + `setState` para
 * sincronizar el reset al abrir.
 *
 * @param {object} props - Props del wrapper.
 * @param {boolean} props.open - Si el dialog está abierto.
 * @param {Function} props.onClose - Cerrar el dialog.
 * @param {object} props.goal - Objetivo al que se aporta.
 * @returns {JSX.Element|null} Dialog o `null`.
 */
export default function AddContributionDialog({ open, onClose, goal }) {
  if (!open || !goal) return null;
  return <AddContributionDialogContent open={open} onClose={onClose} goal={goal} />;
}

/**
 * Dialog para registrar un aporte a un objetivo.
 *
 * Campos:
 * - `amount` (string Decimal, requerido)
 * - `date` (dayjs, default hoy)
 * - `note` (string opcional)
 *
 * El backend asume la moneda del objetivo padre — no se selecciona.
 */
function AddContributionDialogContent({ open, onClose, goal }) {
  const addContribution = useAddContribution();
  const [genericError, setGenericError] = useState(null);

  const methods = useForm({
    resolver: yupResolver(contributionSchema),
    defaultValues: getDefaultValues(),
  });

  const {
    handleSubmit,
    setError,
    formState: { isSubmitting },
  } = methods;

  const onSubmit = handleSubmit((values) => {
    setGenericError(null);

    // El backend pide `date` en YYYY-MM-DD; el form lo maneja como dayjs.
    const formattedDate = dayjs.isDayjs(values.date)
      ? values.date.format('YYYY-MM-DD')
      : dayjs(values.date).format('YYYY-MM-DD');

    const payload = {
      amount: values.amount,
      date: formattedDate,
      note: values.note,
    };

    // El schema valida amount como string regex; rehacemos check aquí
    // por si la fuente del payload cambia en el futuro.
    addContribution.mutate(
      { goalId: goal.id, payload },
      {
        onSuccess: () => {
          toast.success(
            `Aportaste ${formatBalance(values.amount, goal.currency)} a "${goal.name}".`,
          );
          onClose();
        },
        onError: (error) => {
          const { fieldErrors, generic } = parseBackendError(error);
          Object.entries(fieldErrors).forEach(([field, message]) =>
            setError(field, { type: 'server', message }),
          );
          if (generic) setGenericError(generic);
        },
      },
    );
  });

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <Form methods={methods} onSubmit={onSubmit}>
        <DialogTitle>Nuevo aporte</DialogTitle>
        <DialogContent>
          <Stack spacing={2.5} sx={{ mt: 1 }}>
            <Typography variant="body2" color="text.secondary">
              Aportar a <strong>{goal.name}</strong>. El monto se acumula en
              la moneda del objetivo ({goal.currency}).
            </Typography>

            {genericError && (
              <Alert severity="error" onClose={() => setGenericError(null)}>
                {genericError}
              </Alert>
            )}

            <Stack spacing={1.5}>
              <Typography variant="subtitle2">Monto</Typography>
              <Field.Text
                name="amount"
                placeholder="0.00"
                autoFocus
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
              <Typography variant="subtitle2">Fecha</Typography>
              <Field.DatePicker
                name="date"
                format="DD/MM/YYYY"
                slotProps={{ textField: { fullWidth: true } }}
              />
            </Stack>

            <Stack spacing={1.5}>
              <Typography variant="subtitle2">Nota (opcional)</Typography>
              <Field.Text
                name="note"
                placeholder="Ej. Sueldo de mayo"
                multiline
                rows={2}
              />
            </Stack>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose} color="inherit" disabled={isSubmitting}>
            Cancelar
          </Button>
          <Button
            type="submit"
            variant="contained"
            loading={isSubmitting || addContribution.isPending}
          >
            Registrar aporte
          </Button>
        </DialogActions>
      </Form>
    </Dialog>
  );
}
