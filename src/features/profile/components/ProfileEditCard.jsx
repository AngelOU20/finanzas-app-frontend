import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';

import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Stack,
  Typography,
} from '@mui/material';

import { Form, Field } from '@/components/hook-form';
import { useUpdateMe } from '@/features/auth';
import { profileSchema } from '@/features/profile/schemas/profileSchema';

/**
 * Convierte un error 400 del backend en un mensaje de error de campo
 * para react-hook-form. Si el payload trae `{ field: [msg] }` lo
 * mapea; caso contrario devuelve un mensaje genérico al banner.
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
      if (['username', 'first_name', 'last_name', 'avatar'].includes(field)) {
        fieldErrors[field] = message;
      } else if (!generic) {
        generic = message;
      }
    });
  }

  if (!Object.keys(fieldErrors).length && !generic) {
    generic = 'No se pudo guardar los cambios. Intenta de nuevo.';
  }

  return { fieldErrors, generic };
};

/**
 * Tarjeta con formulario para editar los datos personales del usuario.
 *
 * Edita `username`, `first_name`, `last_name` en una sola llamada a
 * `PATCH /users/me/`. El avatar tiene su propio componente
 * (`AvatarPicker`) y se persiste por separado.
 *
 * @param {object} props - Props del componente.
 * @param {object} props.user - Usuario autenticado actual.
 * @returns {JSX.Element} Tarjeta con form.
 */
export default function ProfileEditCard({ user }) {
  const updateMe = useUpdateMe();
  const [genericError, setGenericError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);

  const defaultValues = {
    username: user.username ?? '',
    first_name: user.first_name ?? '',
    last_name: user.last_name ?? '',
  };

  const methods = useForm({
    resolver: yupResolver(profileSchema),
    defaultValues,
  });

  const {
    handleSubmit,
    reset,
    setError,
    formState: { isSubmitting, isDirty },
  } = methods;

  useEffect(() => {
    reset(defaultValues);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user.id, user.username, user.first_name, user.last_name]);

  const onSubmit = handleSubmit((values) => {
    setGenericError(null);
    setSuccessMessage(null);

    updateMe.mutate(values, {
      onSuccess: () => {
        setSuccessMessage('Datos actualizados correctamente.');
      },
      onError: (error) => {
        const { fieldErrors, generic } = parseBackendError(error);
        Object.entries(fieldErrors).forEach(([field, message]) => {
          setError(field, { type: 'server', message });
        });
        if (generic) setGenericError(generic);
      },
    });
  });

  return (
    <Card>
      <CardContent>
        <Stack spacing={0.5} sx={{ mb: 3 }}>
          <Typography variant="h6">Datos personales</Typography>
          <Typography variant="body2" color="text.secondary">
            Actualiza tu nombre de usuario y datos visibles.
          </Typography>
        </Stack>

        {genericError && (
          <Alert severity="error" sx={{ mb: 2 }} onClose={() => setGenericError(null)}>
            {genericError}
          </Alert>
        )}

        {successMessage && (
          <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccessMessage(null)}>
            {successMessage}
          </Alert>
        )}

        <Form methods={methods} onSubmit={onSubmit}>
          <Box
            sx={{
              display: 'grid',
              gap: 2,
              gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
            }}
          >
            <Field.Text
              name="first_name"
              label="Nombre"
              autoComplete="given-name"
              slotProps={{ inputLabel: { shrink: true } }}
            />
            <Field.Text
              name="last_name"
              label="Apellido"
              autoComplete="family-name"
              slotProps={{ inputLabel: { shrink: true } }}
            />
            <Box sx={{ gridColumn: { sm: 'span 2' } }}>
              <Field.Text
                name="username"
                label="Usuario"
                autoComplete="username"
                slotProps={{ inputLabel: { shrink: true } }}
              />
            </Box>
          </Box>

          <Stack
            direction="row"
            sx={{ justifyContent: 'flex-end', mt: 3, gap: 1.5 }}
          >
            <Button
              type="button"
              variant="outlined"
              color="inherit"
              disabled={!isDirty || isSubmitting || updateMe.isPending}
              onClick={() => {
                reset(defaultValues);
                setGenericError(null);
                setSuccessMessage(null);
              }}
            >
              Descartar
            </Button>
            <Button
              type="submit"
              variant="contained"
              loading={isSubmitting || updateMe.isPending}
              disabled={!isDirty}
            >
              Guardar cambios
            </Button>
          </Stack>
        </Form>
      </CardContent>
    </Card>
  );
}
