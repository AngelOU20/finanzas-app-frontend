/**
 * Constantes globales de la aplicación.
 * Centralizan claves de almacenamiento, rutas y otros valores fijos
 * para evitar strings mágicos repartidos por el código.
 */

export const STORAGE_KEYS = Object.freeze({
  AUTH: 'finanzas-auth',
  SETTINGS: 'finanzas-settings',
});

export const ROUTES = Object.freeze({
  HOME: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  PROFILE: '/profile',
});

export const QUERY_KEYS = Object.freeze({
  AUTH_ME: ['auth', 'me'],
});

export const API_PATHS = Object.freeze({
  REGISTER: '/users/register/',
  LOGIN: '/users/login/',
  REFRESH: '/users/login/refresh/',
  LOGOUT: '/users/logout/',
  ME: '/users/me/',
  CHANGE_PASSWORD: '/users/change-password/',
});
