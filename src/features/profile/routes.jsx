import { lazy } from 'react';

import { ROUTES } from '@/config/constants';

const ProfileLayoutPage = lazy(() => import('./pages/ProfileLayoutPage'));
const AccountGeneralPage = lazy(() => import('./pages/AccountGeneralPage'));
const AccountNotificationsPage = lazy(() => import('./pages/AccountNotificationsPage'));
const AccountSocialsPage = lazy(() => import('./pages/AccountSocialsPage'));
const AccountChangePasswordPage = lazy(() => import('./pages/AccountChangePasswordPage'));

/**
 * Rutas del módulo `profile`.
 *
 * `/profile`                  → General (datos personales)
 * `/profile/notifications`    → Notificaciones (visual por ahora)
 * `/profile/socials`          → Redes sociales (visual por ahora)
 * `/profile/change-password`  → Seguridad (cambio de contraseña real)
 *
 * `ProfileLayoutPage` renderiza el `AccountLayout` (tabs + breadcrumbs)
 * una sola vez; las páginas hijas se montan vía `<Outlet />`.
 */
export const profileRoutes = {
  path: ROUTES.PROFILE.slice(1),
  Component: ProfileLayoutPage,
  children: [
    { index: true, Component: AccountGeneralPage },
    { path: 'notifications', Component: AccountNotificationsPage },
    { path: 'socials', Component: AccountSocialsPage },
    { path: 'change-password', Component: AccountChangePasswordPage },
  ],
};
