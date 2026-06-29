import { yupResolver } from '@hookform/resolvers/yup';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  IconButton,
  InputAdornment,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { useState } from 'react';
import { useForm } from 'react-hook-form';

import { useChangePassword } from '@/features/auth/hooks/useChangePassword';
import { changePasswordSchema } from '@/features/profile/schemas/changePasswordSchema';
import { EyeOffOutlined, EyeOutlined, LockOutlined } from '@/icons';

const DEFAULT_VALUES = {
  old_password: '',
  new_password: '',
  new_password_confirm: '',
};

const SUCCESS_TIMEOUT_MS = 4000;

/**
 * Extrae un mensaje de error legible desde una respuesta de DRF.
 * @param {object} error - Error de la mutación.
 * @returns {string} Mensaje listo para mostrar al usuario.
 */
const extractErrorMessage = (error) => {
  const data = error?.response?.data;
  if (typeof data === 'string') return data;
  if (data?.detail) return data.detail;
  if (data && typeof data === 'object') {
    const firstKey = Object.keys(data)[0];
    const value = data[firstKey];
    const message = Array.isArray(value) ? value[0] : value;
    if (typeof message === 'string') return message;
  }
  return 'No se pudo actualizar la contraseña. Intenta de nuevo';
};

/**
 * Adornment con un toggle de visibilidad de contraseña.
 * @param {object} props - Props del componente.
 * @param {boolean} props.visible - Si la contraseña está visible.
 * @param {Function} props.onToggle - Handler al alternar la visibilidad.
 * @returns {JSX.Element} Adornment con icono de ojo.
 */
function PasswordVisibilityAdornment({ visible, onToggle }) {
  return (
    <InputAdornment position="end">
      <IconButton
        onClick={onToggle}
        edge="end"
        size="small"
        aria-label={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
      >
        {visible ? <EyeOutlined fontSize="small" /> : <EyeOffOutlined fontSize="small" />}
      </IconButton>
    </InputAdornment>
  );
}

/**
 * Tarjeta con el formulario de cambio de contraseña.
 * Usa el hook `useChangePassword` (mutación de TanStack Query) que llama
 * a `POST /users/change-password/`.
 *
 * @returns {JSX.Element} Tarjeta con formulario.
 */
export default function ChangePasswordCard() {
  const changePassword = useChangePassword();
  const [success, setSuccess] = useState(false);
  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: DEFAULT_VALUES,
    resolver: yupResolver(changePasswordSchema),
  });

  const onSubmit = (values) => {
    changePassword.mutate(values, {
      onSuccess: () => {
        reset();
        setSuccess(true);
        setTimeout(() => setSuccess(false), SUCCESS_TIMEOUT_MS);
      },
    });
  };

  return (
    <Card>
      <CardContent>
        <Stack direction="row" spacing={2} alignItems="center" mb={3}>
          <Box
            sx={{
              width: 44,
              height: 44,
              borderRadius: 1.5,
              bgcolor: 'primary.lighter',
              color: 'primary.darker',
              display: 'grid',
              placeItems: 'center',
            }}
          >
            <LockOutlined />
          </Box>
          <Stack>
            <Typography variant="h6">Cambiar contraseña</Typography>
            <Typography variant="body2" color="text.secondary">
              Usa una contraseña fuerte y única para esta cuenta.
            </Typography>
          </Stack>
        </Stack>

        <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
          <Stack spacing={2.5}>
            {success && (
              <Alert severity="success">Contraseña actualizada correctamente</Alert>
            )}
            {changePassword.isError && (
              <Alert severity="error">{extractErrorMessage(changePassword.error)}</Alert>
            )}

            <TextField
              label="Contraseña actual"
              type={showOld ? 'text' : 'password'}
              autoComplete="current-password"
              error={Boolean(errors.old_password)}
              helperText={errors.old_password?.message}
              slotProps={{
                input: {
                  endAdornment: (
                    <PasswordVisibilityAdornment
                      visible={showOld}
                      onToggle={() => setShowOld((prev) => !prev)}
                    />
                  ),
                },
              }}
              {...register('old_password')}
            />

            <TextField
              label="Nueva contraseña"
              type={showNew ? 'text' : 'password'}
              autoComplete="new-password"
              error={Boolean(errors.new_password)}
              helperText={errors.new_password?.message ?? 'Mínimo 10 caracteres'}
              slotProps={{
                input: {
                  endAdornment: (
                    <PasswordVisibilityAdornment
                      visible={showNew}
                      onToggle={() => setShowNew((prev) => !prev)}
                    />
                  ),
                },
              }}
              {...register('new_password')}
            />

            <TextField
              label="Confirmar nueva contraseña"
              type={showConfirm ? 'text' : 'password'}
              autoComplete="new-password"
              error={Boolean(errors.new_password_confirm)}
              helperText={errors.new_password_confirm?.message}
              slotProps={{
                input: {
                  endAdornment: (
                    <PasswordVisibilityAdornment
                      visible={showConfirm}
                      onToggle={() => setShowConfirm((prev) => !prev)}
                    />
                  ),
                },
              }}
              {...register('new_password_confirm')}
            />

            <Stack direction="row" sx={{ justifyContent: 'flex-end' }}>
              <Button
                type="submit"
                variant="contained"
                disabled={changePassword.isPending}
                sx={{
                  bgcolor: 'common.white',
                  color: 'grey.900',
                  px: 3,
                  '&:hover': { bgcolor: 'grey.300' },
                  '&.Mui-disabled': { bgcolor: 'action.disabledBackground' },
                }}
              >
                {changePassword.isPending ? 'Actualizando...' : 'Actualizar contraseña'}
              </Button>
            </Stack>
          </Stack>
        </Box>
      </CardContent>
    </Card>
  );
}
