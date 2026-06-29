import { lazy } from 'react';

const BudgetsListPage = lazy(() => import('./pages/BudgetsListPage'));
const BudgetFormPage = lazy(() => import('./pages/BudgetFormPage'));
const BudgetDetailPage = lazy(() => import('./pages/BudgetDetailPage'));

/**
 * Rutas del módulo `presupuestos`.
 *
 * - `/presupuestos`              → listado del mes con selector y filtros
 * - `/presupuestos/nuevo`        → form de creación
 * - `/presupuestos/:id`          → detalle con hero, stats y tx consumidoras
 * - `/presupuestos/:id/editar`   → form de edición
 *
 * Todas lazy-loaded; el chunk del módulo se baja solo cuando el usuario
 * navega a alguna ruta de `/presupuestos/*`.
 */
export const presupuestosRoutes = {
  path: 'presupuestos',
  children: [
    { index: true, Component: BudgetsListPage },
    { path: 'nuevo', Component: BudgetFormPage },
    { path: ':id', Component: BudgetDetailPage },
    { path: ':id/editar', Component: BudgetFormPage },
  ],
};
