import { lazy } from 'react';

const HomePage = lazy(() => import('./pages/HomePage'));

/**
 * Rutas del módulo `home`.
 * Se monta como índice del `MainLayout` (path `/`). Lazy-loaded para
 * que el bundle inicial no la traiga; React Router resuelve via la
 * Suspense del layout.
 */
export const homeRoutes = {
  index: true,
  Component: HomePage,
};
