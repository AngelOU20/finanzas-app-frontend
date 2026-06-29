import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { STORAGE_KEYS } from '@/config/constants';

/**
 * Store de autenticación.
 * Persiste el access token, el refresh token y los datos del usuario en
 * `localStorage` para que la sesión sobreviva al refresco de la página.
 *
 * Solo guarda estado de cliente (tokens y user). Los datos del servidor
 * (ej. refrescar `/users/me/`) se manejan con TanStack Query.
 */
export const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      accessToken: null,
      refreshToken: null,

      /**
       * Indica si el usuario tiene una sesión activa.
       * @returns {boolean} `true` si existe un access token.
       */
      isAuthenticated: () => Boolean(get().accessToken),

      /**
       * Establece la sesión completa tras un login exitoso.
       * @param {object} session - Datos retornados por el endpoint de login.
       * @param {object} session.user - Datos del usuario.
       * @param {string} session.access - Access token JWT.
       * @param {string} session.refresh - Refresh token JWT.
       */
      setSession: ({ user, access, refresh }) => {
        set({ user, accessToken: access, refreshToken: refresh });
      },

      /**
       * Actualiza solo los tokens manteniendo los datos del usuario.
       * Usado por el interceptor de axios cuando rota el refresh token.
       * @param {object} tokens - Tokens nuevos.
       * @param {string} tokens.access - Access token JWT nuevo.
       * @param {string} tokens.refresh - Refresh token JWT nuevo.
       */
      setTokens: ({ access, refresh }) => {
        set({ accessToken: access, refreshToken: refresh });
      },

      /**
       * Reemplaza los datos del usuario (ej. tras editar perfil).
       * @param {object} user - Datos del usuario.
       */
      setUser: (user) => {
        set({ user });
      },

      /**
       * Limpia toda la sesión (logout o expiración del refresh token).
       */
      clearSession: () => {
        set({ user: null, accessToken: null, refreshToken: null });
      },
    }),
    {
      name: STORAGE_KEYS.AUTH,
      partialize: (state) => ({
        user: state.user,
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
      }),
    },
  ),
);
