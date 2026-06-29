import { varAlpha } from 'minimal-shared/utils';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

import AuthIllustration from '@/features/auth/components/AuthIllustration';

/**
 * Panel izquierdo del layout de autenticación.
 * Renderiza un fondo con gradiente sutil del color primary, título y
 * subtítulo de bienvenida, y la `AuthIllustration` SVG del proyecto
 * (que se adapta al modo light/dark gracias al theme).
 *
 * Solo se muestra a partir del breakpoint `layoutQuery` (oculto en mobile).
 *
 * @param {object} props - Props del componente.
 * @param {object} [props.sx] - Estilos sx adicionales.
 * @param {string} [props.layoutQuery='md'] - Breakpoint a partir del cual se muestra.
 * @param {string} [props.title] - Título principal.
 * @param {string} [props.subtitle] - Subtítulo descriptivo.
 * @returns {JSX.Element} Sección decorativa.
 */
export function AuthSplitSection({
  sx,
  layoutQuery = 'md',
  title = 'Bienvenido a Finanzas',
  subtitle = 'Toma el control de tu dinero. Visualiza, planifica y haz crecer tus ahorros.',
  ...other
}) {
  return (
    <Box
      sx={[
        (theme) => ({
          background: `linear-gradient(135deg, ${varAlpha(theme.vars.palette.primary.darkerChannel, 0.16)} 0%, ${varAlpha(theme.vars.palette.primary.mainChannel, 0.08)} 60%, ${varAlpha(theme.vars.palette.background.defaultChannel, 1)} 100%)`,
          px: 3,
          pb: 3,
          width: 1,
          maxWidth: 560,
          display: 'none',
          position: 'relative',
          pt: 'var(--layout-header-desktop-height)',
          [theme.breakpoints.up(layoutQuery)]: {
            gap: 6,
            display: 'flex',
            alignItems: 'center',
            flexDirection: 'column',
            justifyContent: 'center',
          },
        }),
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
      {...other}
    >
      <Box sx={{ maxWidth: 480, textAlign: 'center' }}>
        <Typography variant="h3">{title}</Typography>
        {subtitle && (
          <Typography sx={{ color: 'text.secondary', mt: 2 }}>{subtitle}</Typography>
        )}
      </Box>

      <AuthIllustration />
    </Box>
  );
}
