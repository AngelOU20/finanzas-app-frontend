import { useState } from 'react';
import { useBoolean } from 'minimal-shared/hooks';

import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  IconButton,
  InputAdornment,
  Stack,
  TextField,
  Typography,
} from '@mui/material';

import { useDeleteMe } from '@/features/auth';
import { Iconify } from '@/components/iconify';

/**
 * Extrae un mensaje de error legible desde una respuesta de axios.
 * Da prioridad al campo `password` (caso más común: contraseña incorrecta).
 *
 * @param {object} error - Error capturado.
 * @returns {string} Mensaje listo para mostrar.
 */
const extractErrorMessage = (error) => {
  const data = error?.response?.data;
  if (typeof data === 'string') return data;
  if (data?.password) {
    return Array.isArray(data.password) ? data.password[0] : String(data.password);
  }
  if (data?.detail) return data.detail;
  if (data && typeof data === 'object') {
    const firstKey = Object.keys(data)[0];
    const value = data[firstKey];
    if (Array.isArray(value)) return value[0];
    if (typeof value === 'string') return value;
  }
  return 'No se pudo eliminar la cuenta. Intenta de nuevo.';
};

/**
 * Modal de confirmación para eliminar la propia cuenta.
 * Pide la contraseña actual como confirmación. Al éxito, dispara el
 * cleanup del `useDeleteMe` (logout + redirect a `/login`).
 *
 * @param {object} props - Props del componente.
 * @param {boolean} props.open - Si el dialog está abierto.
 * @param {Function} props.onClose - Handler de cierre.
 * @returns {JSX.Element} Dialog.
 */
export default function DeleteAccountDialog({ open, onClose }) {
  const deleteMe = useDeleteMe();
  const showPassword = useBoolean();
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState(null);

  const handleClose = () => {
    if (deleteMe.isPending) return;
    setPassword('');
    setErrorMessage(null);
    onClose();
  };

  const handleConfirm = () => {
    if (!password) {
      setErrorMessage('Ingresá tu contraseña para confirmar.');
      return;
    }
    setErrorMessage(null);
    deleteMe.mutate(
      { password },
      {
        onError: (error) => setErrorMessage(extractErrorMessage(error)),
      },
    );
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="xs" fullWidth>
      <DialogTitle>Eliminar cuenta</DialogTitle>
      <DialogContent>
        <Stack spacing={2}>
          <DialogContentText>
            Esta acción <b>desactiva tu cuenta</b>. No podrás volver a iniciar
            sesión con tus credenciales y todas tus sesiones activas serán
            cerradas. Tus datos quedan guardados por si necesitás reactivar la
            cuenta en el futuro.
          </DialogContentText>

          <Typography variant="body2" color="text.secondary">
            Ingresá tu contraseña actual para confirmar:
          </Typography>

          <TextField
            label="Contraseña"
            type={showPassword.value ? 'text' : 'password'}
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            error={Boolean(errorMessage)}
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

          {errorMessage && <Alert severity="error">{errorMessage}</Alert>}
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose} color="inherit" disabled={deleteMe.isPending}>
          Cancelar
        </Button>
        <Button
          onClick={handleConfirm}
          color="error"
          variant="contained"
          loading={deleteMe.isPending}
        >
          Eliminar cuenta
        </Button>
      </DialogActions>
    </Dialog>
  );
}
