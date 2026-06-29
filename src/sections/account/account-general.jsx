import * as yup from 'yup';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { isValidPhoneNumber } from 'react-phone-number-input/input';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';

import { toast } from '@/components/snackbar';
import { Form, Field } from '@/components/hook-form';

import DeleteAccountDialog from '@/features/profile/components/DeleteAccountDialog';
import { useMe, useUpdateMe } from '@/features/auth';

// ----------------------------------------------------------------------

const USERNAME_REGEX = /^[\w.@+-]+$/;

/**
 * Cambiar a `true` cuando el backend acepte los campos extendidos
 * (`phone_number`, `country`, `address`, `state`, `city`, `zip_code`,
 * `about`, `is_public`). Ver la spec entregada al backend dev.
 *
 * Mientras está en `false`, el form muestra los inputs y valida, pero
 * el payload del `PATCH` solo envía los 4 campos que el backend ya
 * soporta hoy.
 */
const BACKEND_SUPPORTS_EXTENDED_FIELDS = true;

/**
 * Schema de validación del formulario. Valida todos los campos
 * visibles. El subset que efectivamente se envía al backend depende
 * de `BACKEND_SUPPORTS_EXTENDED_FIELDS`.
 */
export const UpdateUserSchema = yup.object({
  username: yup
    .string()
    .trim()
    .min(3, 'El usuario debe tener al menos 3 caracteres')
    .max(150, 'El usuario no puede tener más de 150 caracteres')
    .matches(USERNAME_REGEX, 'Solo letras, números y los caracteres . @ + - _')
    .required('El usuario es obligatorio'),
  first_name: yup
    .string()
    .trim()
    .max(150, 'El nombre no puede tener más de 150 caracteres')
    .default(''),
  last_name: yup
    .string()
    .trim()
    .max(150, 'El apellido no puede tener más de 150 caracteres')
    .default(''),
  avatar: yup.string().trim().default(''),
  // Extendidos (visuales hasta que el backend los soporte)
  phone_number: yup
    .string()
    .test('valid-phone', 'Teléfono inválido', (value) => !value || isValidPhoneNumber(value))
    .default(''),
  country: yup.string().nullable().default(null),
  address: yup.string().trim().max(255, 'Máximo 255 caracteres').default(''),
  state: yup.string().trim().max(120, 'Máximo 120 caracteres').default(''),
  city: yup.string().trim().max(120, 'Máximo 120 caracteres').default(''),
  zip_code: yup.string().trim().max(20, 'Máximo 20 caracteres').default(''),
  about: yup.string().trim().max(500, 'Máximo 500 caracteres').default(''),
  is_public: yup.boolean().default(false),
});

// ----------------------------------------------------------------------

/**
 * Construye el payload a enviar al backend según los campos soportados.
 *
 * @param {object} values - Valores del form.
 * @returns {object} Payload filtrado.
 */
const buildPayload = (values) => {
  const base = {
    username: values.username,
    first_name: values.first_name,
    last_name: values.last_name,
    avatar: values.avatar,
  };

  if (!BACKEND_SUPPORTS_EXTENDED_FIELDS) return base;

  return {
    ...base,
    phone_number: values.phone_number,
    country: values.country,
    address: values.address,
    state: values.state,
    city: values.city,
    zip_code: values.zip_code,
    about: values.about,
    is_public: values.is_public,
  };
};

/**
 * Mapea errores 400 del backend a `setError` de react-hook-form.
 *
 * @param {object} error - Error de axios.
 * @returns {{ fieldErrors: object, generic: string|null }}
 */
const parseBackendError = (error) => {
  const data = error?.response?.data;
  const fieldErrors = {};
  let generic = null;

  const KNOWN_FIELDS = [
    'username',
    'first_name',
    'last_name',
    'avatar',
    'phone_number',
    'country',
    'address',
    'state',
    'city',
    'zip_code',
    'about',
    'is_public',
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
    generic = 'No se pudieron guardar los cambios. Intenta de nuevo.';
  }
  return { fieldErrors, generic };
};

// ----------------------------------------------------------------------

/**
 * Formulario de datos personales (tab "General").
 * Layout: card izquierdo con avatar + Perfil público + Eliminar cuenta;
 * card derecho con datos personales, dirección y bio.
 *
 * @returns {JSX.Element} Formulario.
 */
export function AccountGeneral() {
  const { data: user } = useMe();
  const updateMe = useUpdateMe();
  const [deleteOpen, setDeleteOpen] = useState(false);

  const currentUser = {
    username: user?.username ?? '',
    first_name: user?.first_name ?? '',
    last_name: user?.last_name ?? '',
    avatar: user?.avatar ?? '',
    phone_number: user?.phone_number ?? '',
    country: user?.country ?? null,
    address: user?.address ?? '',
    state: user?.state ?? '',
    city: user?.city ?? '',
    zip_code: user?.zip_code ?? '',
    about: user?.about ?? '',
    is_public: user?.is_public ?? false,
  };

  const methods = useForm({
    mode: 'all',
    resolver: yupResolver(UpdateUserSchema),
    defaultValues: {
      username: '',
      first_name: '',
      last_name: '',
      avatar: '',
      phone_number: '',
      country: null,
      address: '',
      state: '',
      city: '',
      zip_code: '',
      about: '',
      is_public: false,
    },
    values: currentUser,
  });

  const {
    handleSubmit,
    setError,
    formState: { isSubmitting, isDirty },
  } = methods;

  const onSubmit = handleSubmit((values) => {
    const payload = buildPayload(values);
    updateMe.mutate(payload, {
      onSuccess: () => {
        toast.success('Datos actualizados correctamente.');
      },
      onError: (error) => {
        const { fieldErrors, generic } = parseBackendError(error);
        Object.entries(fieldErrors).forEach(([field, message]) =>
          setError(field, { type: 'server', message }),
        );
        if (generic) toast.error(generic);
      },
    });
  });

  const isPending = isSubmitting || updateMe.isPending;

  return (
    <Form methods={methods} onSubmit={onSubmit}>
      <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: 4 }}>
          <Card sx={{ pt: 8, pb: 5, px: 3, textAlign: 'center' }}>
            <Field.AvatarSelect
              name="avatar"
              helperText="Click en el avatar para abrir el selector"
            />

            <Stack spacing={0.5} sx={{ mt: 4, alignItems: 'center' }}>
              <Typography variant="subtitle1">
                {user?.first_name || user?.last_name
                  ? `${user.first_name ?? ''} ${user.last_name ?? ''}`.trim()
                  : user?.username}
              </Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                {user?.email}
              </Typography>
            </Stack>

            <Field.Switch
              name="is_public"
              labelPlacement="start"
              label="Perfil público"
              sx={{ mt: 4 }}
            />

            <Button
              variant="soft"
              color="error"
              sx={{ mt: 3 }}
              onClick={() => setDeleteOpen(true)}
            >
              Eliminar cuenta
            </Button>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, md: 8 }}>
          <Card sx={{ p: 3 }}>
            <Box
              sx={{
                rowGap: 3,
                columnGap: 2,
                display: 'grid',
                gridTemplateColumns: { xs: 'repeat(1, 1fr)', sm: 'repeat(2, 1fr)' },
              }}
            >
              <Field.Text name="first_name" label="Nombre" />
              <Field.Text name="last_name" label="Apellido" />
              <Field.Text name="username" label="Usuario" />
              <Field.Text
                name="email"
                label="Correo electrónico"
                value={user?.email ?? ''}
                disabled
                helperText="El email no es editable"
              />
              <Field.Phone name="phone_number" label="Teléfono" />
              <Field.CountrySelect
                name="country"
                label="País"
                placeholder="Elegí un país"
                displayValue="code"
              />
              <Field.Text name="address" label="Dirección" />
              <Field.Text name="state" label="Provincia / región" />
              <Field.Text name="city" label="Ciudad" />
              <Field.Text name="zip_code" label="Código postal" />
            </Box>

            <Stack spacing={3} sx={{ mt: 3, alignItems: 'flex-end' }}>
              <Field.Text
                name="about"
                multiline
                rows={4}
                label="Sobre mí"
                helperText="Máximo 500 caracteres."
              />

              <Button
                type="submit"
                variant="contained"
                loading={isPending}
                disabled={!isDirty}
              >
                Guardar cambios
              </Button>
            </Stack>
          </Card>
        </Grid>
      </Grid>

      <DeleteAccountDialog open={deleteOpen} onClose={() => setDeleteOpen(false)} />
    </Form>
  );
}
