import { Box, Card, Chip, Stack, Typography } from '@mui/material';

import UserAvatar from '@/components/UserAvatar';

/**
 * Cabecera del perfil con cover gradient + avatar grande superpuesto.
 * El gradiente usa el color primario del tema actual, así que cambia
 * automáticamente al modificar el preset desde el panel de configuración.
 *
 * @param {object} props - Props del componente.
 * @param {object} props.user - Datos del usuario autenticado.
 * @returns {JSX.Element} Tarjeta con cover y datos del usuario.
 */
export default function ProfileCover({ user }) {
  return (
    <Card sx={{ overflow: 'hidden' }}>
      <Box
        sx={{
          height: { xs: 160, md: 220 },
          background: (theme) =>
            `linear-gradient(135deg, ${theme.palette.primary.darker} 0%, ${theme.palette.primary.main} 60%, ${theme.palette.primary.light} 100%)`,
          position: 'relative',
        }}
      />

      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        alignItems={{ xs: 'center', sm: 'flex-end' }}
        spacing={{ xs: 1.5, sm: 3 }}
        sx={{
          px: { xs: 3, md: 4 },
          pb: 3,
          mt: { xs: -7, sm: -8 },
          textAlign: { xs: 'center', sm: 'left' },
        }}
      >
        <Box
          sx={{
            width: { xs: 112, sm: 144 },
            height: { xs: 112, sm: 144 },
            borderRadius: '50%',
            border: '4px solid',
            borderColor: 'background.paper',
            boxShadow: (theme) => theme.customShadows.z16,
            overflow: 'hidden',
            flexShrink: 0,
          }}
        >
          <UserAvatar
            user={user}
            size={144}
            sx={{
              width: '100%',
              height: '100%',
              fontSize: { xs: 36, sm: 48 },
            }}
          />
        </Box>

        <Stack spacing={0.75} sx={{ pb: { sm: 1 }, flex: 1 }}>
          <Typography variant="h4">
            {user.first_name} {user.last_name}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {user.email}
          </Typography>
          <Stack
            direction="row"
            spacing={1}
            justifyContent={{ xs: 'center', sm: 'flex-start' }}
          >
            <Chip
              label={`@${user.username}`}
              size="small"
              variant="outlined"
              sx={{ fontWeight: 500 }}
            />
            <Chip label={user.role} size="small" color="primary" />
          </Stack>
        </Stack>
      </Stack>
    </Card>
  );
}
