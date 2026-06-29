import { lazy } from 'react';

const AccountsListPage = lazy(() => import('./pages/AccountsListPage'));
const AccountFormPage = lazy(() => import('./pages/AccountFormPage'));
const AccountDetailPage = lazy(() => import('./pages/AccountDetailPage'));

/**
 * Rutas del módulo `cuentas`.
 *
 * - `/cuentas`              → listado con filtros + resumen por moneda
 * - `/cuentas/nueva`        → form de creación
 * - `/cuentas/:id`          → detalle con hero, stats del mes y últimas tx
 * - `/cuentas/:id/editar`   → form de edición (carga detalle vía useAccount)
 *
 * Todas lazy-loaded; el chunk del módulo se baja solo cuando el usuario
 * navega a alguna ruta de `/cuentas/*`.
 */
export const cuentasRoutes = {
  path: 'cuentas',
  children: [
    { index: true, Component: AccountsListPage },
    { path: 'nueva', Component: AccountFormPage },
    { path: ':id', Component: AccountDetailPage },
    { path: ':id/editar', Component: AccountFormPage },
  ],
};
