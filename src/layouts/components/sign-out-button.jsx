import Button from '@mui/material/Button';

import { useLogout } from '@/features/auth/hooks/useLogout';

/**
 * Botón de cierre de sesión que dispara el flujo `useLogout` del
 * proyecto (blacklist del refresh token + redirect a /login).
 *
 * @param {object} props - Props del componente.
 * @param {Function} [props.onClose] - Handler opcional para cerrar el
 *   contenedor (drawer/popover) antes de navegar.
 * @param {object} [props.sx] - Estilos sx adicionales.
 * @returns {JSX.Element} Botón.
 */
export function SignOutButton({ onClose, sx, ...other }) {
  const logout = useLogout();

  const handleLogout = () => {
    onClose?.();
    logout.mutate();
  };

  return (
    <Button
      fullWidth
      variant="soft"
      size="large"
      color="error"
      onClick={handleLogout}
      disabled={logout.isPending}
      sx={sx}
      {...other}
    >
      {logout.isPending ? 'Cerrando sesión...' : 'Cerrar sesión'}
    </Button>
  );
}
