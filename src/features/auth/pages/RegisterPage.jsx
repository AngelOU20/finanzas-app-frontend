import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useBoolean } from 'minimal-shared/hooks';
import { yupResolver } from '@hookform/resolvers/yup';

import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import { useNavigate } from 'react-router';

import { Iconify } from '@/components/iconify';
import { Form, Field } from '@/components/hook-form';
import { ROUTES } from '@/config/constants';
import { useRegister } from '@/features/auth/hooks/useRegister';
import { registerSchema } from '@/features/auth/schemas/registerSchema';
import { FormHead } from '@/auth/components/form-head';
import { RouterLink } from '@/routes/components';

const DEFAULT_VALUES = {
  username: '',
  first_name: '',
  last_name: '',
  email: '',
  password: '',
  password_confirm: '',
};

/**
 * Convierte un error del backend en un mensaje legible.
 * @param {object} error - Error capturado.
 * @returns {string} Mensaje listo para mostrar.
 */
const extractErrorMessage = (error) => {
  const data = error?.response?.data;
  if (typeof data === 'string') return data;
  if (data?.detail) return data.detail;
  if (data && typeof data === 'object') {
    const firstKey = Object.keys(data)[0];
    const value = data[firstKey];
    if (Array.isArray(value)) return `${firstKey}: ${value[0]}`;
    if (typeof value === 'string') return value;
  }
  return 'No se pudo crear la cuenta. Intenta de nuevo';
};

/**
 * Página de registro.
 * Estructura visual basada en `jwt-sign-up-view` de Minimals,
 * conectada a nuestro `useRegister` + schema yup.
 *
 * @returns {JSX.Element} Formulario de registro.
 */
export default function RegisterPage() {
  const navigate = useNavigate();
  const register = useRegister();
  const showPassword = useBoolean();
  const showPasswordConfirm = useBoolean();
  const [errorMessage, setErrorMessage] = useState(null);

  const methods = useForm({
    resolver: yupResolver(registerSchema),
    defaultValues: DEFAULT_VALUES,
  });

  const {
    handleSubmit,
    formState: { isSubmitting },
  } = methods;

  const onSubmit = handleSubmit((values) => {
    setErrorMessage(null);
    register.mutate(values, {
      onSuccess: () => navigate(ROUTES.LOGIN, { replace: true }),
      onError: (error) => setErrorMessage(extractErrorMessage(error)),
    });
  });

  const renderForm = () => (
    <Box sx={{ gap: 3, display: 'flex', flexDirection: 'column' }}>
      <Box
        sx={{ display: 'flex', gap: { xs: 3, sm: 2 }, flexDirection: { xs: 'column', sm: 'row' } }}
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
      </Box>

      <Field.Text
        name="username"
        label="Usuario"
        autoComplete="username"
        slotProps={{ inputLabel: { shrink: true } }}
      />

      <Field.Text
        name="email"
        label="Email"
        type="email"
        autoComplete="email"
        slotProps={{ inputLabel: { shrink: true } }}
      />

      <Field.Text
        name="password"
        label="Contraseña"
        placeholder="10+ caracteres"
        autoComplete="new-password"
        type={showPassword.value ? 'text' : 'password'}
        slotProps={{
          inputLabel: { shrink: true },
          input: {
            endAdornment: (
              <InputAdornment position="end">
                <IconButton
                  onClick={showPassword.onToggle}
                  edge="end"
                  aria-label={
                    showPassword.value ? 'Ocultar contraseña' : 'Mostrar contraseña'
                  }
                >
                  <Iconify
                    icon={showPassword.value ? 'solar:eye-bold' : 'solar:eye-closed-bold'}
                  />
                </IconButton>
              </InputAdornment>
            ),
          },
        }}
      />

      <Field.Text
        name="password_confirm"
        label="Confirmar contraseña"
        autoComplete="new-password"
        type={showPasswordConfirm.value ? 'text' : 'password'}
        slotProps={{
          inputLabel: { shrink: true },
          input: {
            endAdornment: (
              <InputAdornment position="end">
                <IconButton
                  onClick={showPasswordConfirm.onToggle}
                  edge="end"
                  aria-label={
                    showPasswordConfirm.value
                      ? 'Ocultar contraseña'
                      : 'Mostrar contraseña'
                  }
                >
                  <Iconify
                    icon={
                      showPasswordConfirm.value ? 'solar:eye-bold' : 'solar:eye-closed-bold'
                    }
                  />
                </IconButton>
              </InputAdornment>
            ),
          },
        }}
      />

      <Button
        fullWidth
        color="inherit"
        size="large"
        type="submit"
        variant="contained"
        loading={isSubmitting || register.isPending}
        loadingIndicator="Creando cuenta..."
      >
        Crear cuenta
      </Button>
    </Box>
  );

  return (
    <>
      <FormHead
        title="Empezá gratis"
        description={
          <>
            {`¿Ya tenés cuenta? `}
            <Link component={RouterLink} href={ROUTES.LOGIN} variant="subtitle2">
              Iniciar sesión
            </Link>
          </>
        }
        sx={{ textAlign: { xs: 'center', md: 'left' } }}
      />

      {register.isSuccess && (
        <Alert severity="success" sx={{ mb: 3 }}>
          Cuenta creada con éxito. Te estamos redirigiendo al login...
        </Alert>
      )}

      {!!errorMessage && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {errorMessage}
        </Alert>
      )}

      <Form methods={methods} onSubmit={onSubmit}>
        {renderForm()}
      </Form>
    </>
  );
}
