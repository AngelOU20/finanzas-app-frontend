import { Avatar } from '@mui/material';

import { findAvatarById } from '@/config/avatars';

/**
 * Devuelve las iniciales del usuario.
 * @param {object|null|undefined} user - Datos del usuario.
 * @returns {string} Una o dos letras en mayúscula.
 */
const getInitials = (user) => {
  if (!user) return '?';
  const first = user.first_name?.[0] ?? '';
  const last = user.last_name?.[0] ?? '';
  const initials = `${first}${last}`.trim();
  return initials || user.username?.[0]?.toUpperCase() || '?';
};

/**
 * Componente de avatar centralizado para toda la app.
 * Lee el avatar elegido desde el propio modelo de usuario (`user.avatar`,
 * formato `avatar-NN`) y muestra el PNG correspondiente del pack
 * estático en `public/avatars/`. Si el usuario no tiene avatar
 * seleccionado, muestra sus iniciales como fallback.
 *
 * @param {object} props - Props del componente.
 * @param {object|null} props.user - Datos del usuario.
 * @param {number} [props.size] - Tamaño en píxeles. Default 40.
 * @param {object} [props.sx] - Sobreescribe estilos de Material UI.
 * @returns {JSX.Element} Componente Avatar de Material UI.
 */
export default function UserAvatar({ user, size = 40, sx, ...props }) {
  const avatar = findAvatarById(user?.avatar);

  return (
    <Avatar
      src={avatar?.src}
      alt={user ? `${user.first_name} ${user.last_name}` : 'Avatar'}
      sx={{
        width: size,
        height: size,
        bgcolor: 'primary.main',
        color: 'primary.contrastText',
        fontWeight: 700,
        fontSize: Math.round(size * 0.36),
        ...sx,
      }}
      {...props}
    >
      {getInitials(user)}
    </Avatar>
  );
}
