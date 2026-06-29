import {
  Avatar,
  Box,
  Button,
  ButtonBase,
  Card,
  CardContent,
  Stack,
  Typography,
} from '@mui/material';

import { AVATAR_OPTIONS } from '@/config/avatars';
import { useUpdateMe } from '@/features/auth';
import { CheckOutlined, PersonOutlined } from '@/icons';

const AVATAR_SIZE = 72;

/**
 * Botón individual para un avatar del catálogo.
 * Resalta el avatar seleccionado con un anillo del color primary y un
 * tilde sobre la imagen. Mientras se está persistiendo la elección
 * queda deshabilitado para evitar dobles requests.
 *
 * @param {object} props - Props del componente.
 * @param {object} props.avatar - Avatar del catálogo (`{id, src}`).
 * @param {boolean} props.active - Si está actualmente seleccionado.
 * @param {boolean} props.disabled - Si el botón está deshabilitado.
 * @param {Function} props.onClick - Handler al hacer click.
 * @returns {JSX.Element} Botón circular.
 */
function AvatarOption({ avatar, active, disabled, onClick }) {
  return (
    <ButtonBase
      onClick={onClick}
      disabled={disabled}
      aria-label={`Elegir ${avatar.id}`}
      sx={{
        position: 'relative',
        width: AVATAR_SIZE + 8,
        height: AVATAR_SIZE + 8,
        borderRadius: '50%',
        padding: '4px',
        border: '2px solid',
        borderColor: active ? 'primary.main' : 'transparent',
        transition: 'all 0.15s ease',
        opacity: disabled && !active ? 0.6 : 1,
        '&:hover': {
          borderColor: active ? 'primary.main' : 'primary.light',
        },
      }}
    >
      <Avatar
        src={avatar.src}
        sx={{
          width: AVATAR_SIZE,
          height: AVATAR_SIZE,
          bgcolor: 'background.default',
          color: 'text.disabled',
        }}
      >
        <PersonOutlined />
      </Avatar>
      {active && (
        <Box
          sx={{
            position: 'absolute',
            bottom: 2,
            right: 2,
            width: 22,
            height: 22,
            borderRadius: '50%',
            bgcolor: 'primary.main',
            color: 'primary.contrastText',
            display: 'grid',
            placeItems: 'center',
            border: '2px solid',
            borderColor: 'background.paper',
          }}
        >
          <CheckOutlined sx={{ fontSize: 14 }} />
        </Box>
      )}
    </ButtonBase>
  );
}

/**
 * Tarjeta con la grilla de avatares disponibles para que el usuario
 * elija el suyo. Persiste la elección en el backend vía `PATCH
 * /users/me/` y, en éxito, invalida la query `me` para que el avatar
 * se vea al instante en header, drawer y profile cover.
 *
 * @param {object} props - Props del componente.
 * @param {object} props.user - Datos del usuario autenticado.
 * @returns {JSX.Element} Tarjeta con el picker.
 */
export default function AvatarPicker({ user }) {
  const updateMe = useUpdateMe();

  const handleSelect = (avatarId) => {
    if (updateMe.isPending) return;
    updateMe.mutate({ avatar: avatarId });
  };

  const handleClear = () => {
    if (updateMe.isPending) return;
    updateMe.mutate({ avatar: '' });
  };

  return (
    <Card>
      <CardContent>
        <Stack
          direction="row"
          sx={{ alignItems: 'center', justifyContent: 'space-between', mb: 1 }}
        >
          <Stack>
            <Typography variant="h6">Elige tu avatar</Typography>
            <Typography variant="body2" color="text.secondary">
              {updateMe.isPending
                ? 'Guardando...'
                : 'Se guarda en tu cuenta automáticamente.'}
            </Typography>
          </Stack>
          {user.avatar && (
            <Button
              onClick={handleClear}
              disabled={updateMe.isPending}
              size="small"
              color="inherit"
            >
              Quitar
            </Button>
          )}
        </Stack>

        <Box
          sx={{
            mt: 2,
            display: 'grid',
            gridTemplateColumns: {
              xs: 'repeat(4, 1fr)',
              sm: 'repeat(6, 1fr)',
            },
            gap: 1,
            justifyItems: 'center',
          }}
        >
          {AVATAR_OPTIONS.map((avatar) => (
            <AvatarOption
              key={avatar.id}
              avatar={avatar}
              active={user.avatar === avatar.id}
              disabled={updateMe.isPending}
              onClick={() => handleSelect(avatar.id)}
            />
          ))}
        </Box>
      </CardContent>
    </Card>
  );
}
