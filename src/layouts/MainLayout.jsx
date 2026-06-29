import { Suspense } from 'react';
import { Box, CircularProgress } from '@mui/material';
import { Outlet } from 'react-router';

import { useNavMenu } from '@/features/nav';
import { DashboardLayout } from '@/layouts/dashboard';

/**
 * Fallback minimalista mientras se carga un chunk lazy.
 *
 * @returns {JSX.Element} Spinner centrado.
 */
function RouteLoadingFallback() {
  return (
    <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 8 }}>
      <CircularProgress />
    </Box>
  );
}

/**
 * Layout principal de rutas autenticadas.
 *
 * - Lee el menú lateral desde `useNavMenu` (TanStack Query). Mientras
 *   carga / si falla, usa los datos mock como fallback automático
 *   (`navMenuMock` ya está hidratado en la query).
 * - Envuelve `<Outlet />` en `<Suspense>` para que los módulos
 *   lazy-loaded muestren un spinner mientras descargan el chunk.
 *
 * @returns {JSX.Element} Layout del dashboard.
 */
export default function MainLayout() {
  const { data: navData } = useNavMenu();

  return (
    <DashboardLayout slotProps={{ nav: { data: navData } }}>
      <Suspense fallback={<RouteLoadingFallback />}>
        <Outlet />
      </Suspense>
    </DashboardLayout>
  );
}
