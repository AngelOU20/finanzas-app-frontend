import { lazy } from 'react';

const GoalsListPage = lazy(() => import('./pages/GoalsListPage'));
const GoalFormPage = lazy(() => import('./pages/GoalFormPage'));
const GoalDetailPage = lazy(() => import('./pages/GoalDetailPage'));

/**
 * Rutas del módulo `objetivos`.
 *
 * - `/objetivos`              → listado con grid de cards y dialog de aporte
 * - `/objetivos/nuevo`        → form de creación (2 cards: Detalle + Meta)
 * - `/objetivos/:id`          → detalle con hero, radial, stats e historial
 * - `/objetivos/:id/editar`   → form de edición
 *
 * Todas lazy-loaded; el chunk se baja solo al navegar.
 */
export const objetivosRoutes = {
  path: 'objetivos',
  children: [
    { index: true, Component: GoalsListPage },
    { path: 'nuevo', Component: GoalFormPage },
    { path: ':id', Component: GoalDetailPage },
    { path: ':id/editar', Component: GoalFormPage },
  ],
};
