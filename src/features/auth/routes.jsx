import { lazy } from 'react';

import { ROUTES } from '@/config/constants';

const LoginPage = lazy(() => import('./pages/LoginPage'));
const RegisterPage = lazy(() => import('./pages/RegisterPage'));

/**
 * Rutas públicas del módulo `auth`.
 * Se montan dentro de `AuthLayout` (split screen + ilustración).
 */
export const authRoutes = [
  { path: ROUTES.LOGIN, Component: LoginPage },
  { path: ROUTES.REGISTER, Component: RegisterPage },
];
