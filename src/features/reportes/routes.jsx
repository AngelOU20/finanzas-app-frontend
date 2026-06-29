import { lazy } from 'react';

const ReportsPage = lazy(() => import('./pages/ReportsPage'));

/**
 * Rutas del módulo `reportes`.
 *
 * Por ahora una sola página (`/reportes`) que muestra todos los reportes
 * agregados. En el futuro se pueden sumar sub-rutas para deep-dives
 * (ej. `/reportes/categoria/:id`, `/reportes/comparativa-anual`).
 *
 * Lazy-loaded para no bajar el chunk hasta que el usuario entre.
 */
export const reportesRoutes = {
  path: 'reportes',
  children: [{ index: true, Component: ReportsPage }],
};
