import * as yup from 'yup';
import { useForm } from 'react-hook-form';
import { useBoolean } from 'minimal-shared/hooks';
import { yupResolver } from '@hookform/resolvers/yup';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';

import { toast } from '@/components/snackbar';
import { Iconify } from '@/components/iconify';
import { Form, Field } from '@/components/hook-form';

import { useChangePassword } from '@/features/auth';

// ----------------------------------------------------------------------

const MIN_PASSWORD_LENGTH = 10;

/**
 * Schema del formulario de cambio de contraseña.
 * Replica las validaciones del backend (`POST /users/change-password/`).
 */
export const ChangePasswordSchema = yup.object({
  old_password: yup.string().required('Ingresá tu contraseña actual'),
  new_password: yup
    .string()
    .min(MIN_PASSWORD_LENGTH, `La nueva contraseña debe tener al menos ${MIN_PASSWORD_LENGTH} caracteres`)
    .notOneOf(
      [yup.ref('old_password')],
      'La nueva contraseña debe ser diferente a la actual',
    )
    .required('Ingresá la nueva contraseña'),
  new_password_confirm: yup
    .string()
    .oneOf([yup.ref('new_password')], 'Las contraseñas no coinciden')
    .required('Confirmá la nueva contraseña'),
});

// ----------------------------------------------------------------------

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

  if (data && typeof data === 'object' && !Array.isArray(data)) {
    Object.entries(data).forEach(([field, value]) => {
      const message = Array.isArray(value) ? value[0] : String(value);
      if (['old_password', 'new_password', 'new_password_confirm'].includes(field)) {
        fieldErrors[field] = message;
      } else if (!generic) {
        generic = message;
      }
    });
  }

  if (!Object.keys(fieldErrors).length && !generic) {
    generic = 'No se pudo cambiar la contraseña. Intenta de nuevo.';
  }
  return { fieldErrors, generic };
};

// ----------------------------------------------------------------------

/**
 * Formulario de cambio de contraseña.
 * Cableado a `POST /users/change-password/` vía `useChangePassword`.
 * En éxito limpia los inputs; en error, mapea los mensajes del backend
 * al field correspondiente.
 *
 * @returns {JSX.Element} Card con el formulario.
 */
export function AccountChangePassword() {
  const showPassword = useBoolean();
  const changePassword = useChangePassword();

  const defaultValues = {
    old_password: '',
    new_password: '',
    new_password_confirm: '',
  };

  const methods = useForm({
    mode: 'all',
    resolver: yupResolver(ChangePasswordSchema),
    defaultValues,
  });

  const {
    reset,
    setError,
    handleSubmit,
    formState: { isSubmitting },
  } = methods;

  const onSubmit = handleSubmit((values) => {
    changePassword.mutate(values, {
      onSuccess: () => {
        reset();
        toast.success('Contraseña actualizada correctamente.');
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

  const isPending = isSubmitting || changePassword.isPending;

  const renderEyeAdornment = () => (
    <InputAdornment position="end">
      <IconButton
        onClick={showPassword.onToggle}
        edge="end"
        aria-label={showPassword.value ? 'Ocultar contraseña' : 'Mostrar contraseña'}
      >
        <Iconify icon={showPassword.value ? 'solar:eye-bold' : 'solar:eye-closed-bold'} />
      </IconButton>
    </InputAdornment>
  );

  return (
    <Form methods={methods} onSubmit={onSubmit}>
      <Card
        sx={{
          p: 3,
          gap: 3,
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <Field.Text
          name="old_password"
          label="Contraseña actual"
          autoComplete="current-password"
          type={showPassword.value ? 'text' : 'password'}
          slotProps={{ input: { endAdornment: renderEyeAdornment() } }}
        />

        <Field.Text
          name="new_password"
          label="Nueva contraseña"
          autoComplete="new-password"
          type={showPassword.value ? 'text' : 'password'}
          slotProps={{ input: { endAdornment: renderEyeAdornment() } }}
          helperText={
            <Box component="span" sx={{ gap: 0.5, display: 'flex', alignItems: 'center' }}>
              <Iconify icon="solar:info-circle-bold" width={16} />
              Mínimo {MIN_PASSWORD_LENGTH} caracteres
            </Box>
          }
        />

        <Field.Text
          name="new_password_confirm"
          label="Confirmar nueva contraseña"
          autoComplete="new-password"
          type={showPassword.value ? 'text' : 'password'}
          slotProps={{ input: { endAdornment: renderEyeAdornment() } }}
        />

        <Button type="submit" variant="contained" loading={isPending} sx={{ ml: 'auto' }}>
          Guardar cambios
        </Button>
      </Card>
    </Form>
  );
}
