import { Outlet } from 'react-router';

import { AccountLayout } from '@/sections/account/account-layout';

/**
 * Layout wrapper para todas las rutas `/profile/*`.
 * Renderiza el `AccountLayout` de Minimals (breadcrumbs + tabs)
 * una sola vez y los hijos a través de `<Outlet />`.
 *
 * @returns {JSX.Element} Layout de account.
 */
export default function ProfileLayoutPage() {
  return (
    <AccountLayout>
      <Outlet />
    </AccountLayout>
  );
}
