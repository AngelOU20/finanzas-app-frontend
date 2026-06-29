import { createBrowserRouter } from 'react-router';

import { routes } from '@/routes/routes';

/**
 * Router principal de la aplicación.
 * Construido con `createBrowserRouter` (React Router v7 en Data Mode)
 * a partir del array de objetos definido en `routes.js`.
 */
export const router = createBrowserRouter(routes);
