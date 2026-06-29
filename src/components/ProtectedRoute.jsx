import { Navigate, Outlet, useLocation } from 'react-router';

import { ROUTES } from '@/config/constants';
import { useAuthStore } from '@/stores/auth.store';

/**
 * Guard para rutas que requieren autenticación.
 * Si el usuario no tiene sesión, redirige al login conservando la ruta
 * de origen en el `state.from` para volver tras un login exitoso.
 *
 * @returns {JSX.Element} El subárbol protegido o un redirect al login.
 */
export default function ProtectedRoute() {
  const isAuthenticated = useAuthStore((state) => Boolean(state.accessToken));
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to={ROUTES.LOGIN} replace state={{ from: location.pathname }} />;
  }

  return <Outlet />;
}
