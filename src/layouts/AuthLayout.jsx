import { Outlet } from 'react-router';

import { AuthSplitLayout } from '@/layouts/auth-split';

/**
 * Layout de las pantallas de autenticación (login, register).
 * Wrapper sobre `AuthSplitLayout`: panel izquierdo con ilustración +
 * bienvenida (a partir de `md`) y panel derecho con el formulario que
 * renderiza el `<Outlet />` del router.
 *
 * @returns {JSX.Element} Layout split.
 */
export default function AuthLayout() {
  return (
    <AuthSplitLayout>
      <Outlet />
    </AuthSplitLayout>
  );
}
