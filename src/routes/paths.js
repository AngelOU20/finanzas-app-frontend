import { ROUTES } from '@/config/constants';

const ACCOUNT_ROOT = ROUTES.PROFILE;

/**
 * Mapa de rutas con la forma esperada por los configs copiados de
 * Minimals (`paths.dashboard.X`). Reexporta lo declarado en
 * `@/config/constants` para mantener una única fuente de verdad.
 *
 * `paths.dashboard.user.account` apunta a nuestra ruta `/profile` para
 * que las vistas de account (general, billing, notifications, etc.)
 * funcionen sin cambios.
 */
export const paths = {
  root: ROUTES.HOME,
  auth: {
    jwt: {
      signIn: ROUTES.LOGIN,
      signUp: ROUTES.REGISTER,
    },
  },
  dashboard: {
    root: ROUTES.HOME,
    profile: ROUTES.PROFILE,
    user: {
      root: ACCOUNT_ROOT,
      account: ACCOUNT_ROOT,
    },
  },
};
