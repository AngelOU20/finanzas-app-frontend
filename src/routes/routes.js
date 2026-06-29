import ProtectedRoute from '@/components/ProtectedRoute';
import { authRoutes } from '@/features/auth';
import { categoriasRoutes } from '@/features/categorias';
import { cuentasRoutes } from '@/features/cuentas';
import { homeRoutes } from '@/features/home';
import { objetivosRoutes } from '@/features/objetivos';
import { presupuestosRoutes } from '@/features/presupuestos';
import { profileRoutes } from '@/features/profile';
import { reportesRoutes } from '@/features/reportes';
import { transaccionesRoutes } from '@/features/transacciones';
import AuthLayout from '@/layouts/AuthLayout';
import MainLayout from '@/layouts/MainLayout';

/**
 * Composición de rutas de la aplicación.
 *
 * Cada módulo (`features/<x>`) declara sus rutas en su propio
 * `routes.jsx` (lazy-loaded) y este archivo solo las junta:
 * - Rutas públicas → `AuthLayout` (login / register)
 * - Rutas privadas → `ProtectedRoute` → `MainLayout` → `<Outlet />`
 *
 * Para agregar un módulo nuevo:
 * 1. Crear `src/features/<modulo>/routes.jsx` exportando un route object.
 * 2. Exponer ese objeto desde `src/features/<modulo>/index.js`.
 * 3. Importarlo acá y agregarlo al array de `children` del MainLayout.
 */
export const routes = [
  {
    Component: AuthLayout,
    children: authRoutes,
  },
  {
    Component: ProtectedRoute,
    children: [
      {
        path: '/',
        Component: MainLayout,
        children: [
          homeRoutes,
          profileRoutes,
          categoriasRoutes,
          cuentasRoutes,
          transaccionesRoutes,
          presupuestosRoutes,
          objetivosRoutes,
          reportesRoutes,
        ],
      },
    ],
  },
];
