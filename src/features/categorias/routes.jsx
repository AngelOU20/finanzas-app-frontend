import { lazy } from 'react';

const CategoriesListPage = lazy(() => import('./pages/CategoriesListPage'));
const CategoryFormPage = lazy(() => import('./pages/CategoryFormPage'));

/**
 * Rutas del módulo `categorias`.
 * Todas lazy-loaded; el chunk del módulo se descarga al navegar a
 * cualquier `/categorias/*`.
 */
export const categoriasRoutes = {
  path: 'categorias',
  children: [
    { index: true, Component: CategoriesListPage },
    { path: 'nueva', Component: CategoryFormPage },
    { path: ':id/editar', Component: CategoryFormPage },
  ],
};
