import axios from 'axios';

import { API_PATHS, ROUTES } from '@/config/constants';
import { useAuthStore } from '@/stores/auth.store';

/**
 * Cliente axios configurado contra el backend Django.
 * El header `Authorization: Bearer <access>` se inyecta automáticamente
 * por el request interceptor cuando hay sesión activa.
 */
export const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

let isRefreshing = false;
let pendingQueue = [];

/**
 * Procesa la cola de requests que esperaron al refresh.
 * Si el refresh fue exitoso, resuelve cada promesa para que la request
 * se reintente; si falló, las rechaza con el error original.
 *
 * @param {Error|null} error - Error si el refresh falló, `null` si tuvo éxito.
 * @param {string|null} token - Nuevo access token si el refresh tuvo éxito.
 */
const processQueue = (error, token = null) => {
  pendingQueue.forEach((entry) => {
    if (error) {
      entry.reject(error);
    } else {
      entry.resolve(token);
    }
  });
  pendingQueue = [];
};

/**
 * Redirige al usuario al login limpiando la sesión.
 * Se ejecuta cuando el refresh token también expiró o fue invalidado.
 */
const redirectToLogin = () => {
  useAuthStore.getState().clearSession();
  if (window.location.pathname !== ROUTES.LOGIN) {
    window.location.href = ROUTES.LOGIN;
  }
};

axiosInstance.interceptors.request.use((config) => {
  const { accessToken } = useAuthStore.getState();
  if (accessToken && !config.headers.Authorization) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  return config;
});

axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const status = error.response?.status;
    const isRefreshCall = originalRequest?.url?.includes(API_PATHS.REFRESH);

    if (status !== 401 || originalRequest._retry || isRefreshCall) {
      return Promise.reject(error);
    }

    const { refreshToken } = useAuthStore.getState();
    if (!refreshToken) {
      redirectToLogin();
      return Promise.reject(error);
    }

    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        pendingQueue.push({ resolve, reject });
      })
        .then((token) => {
          originalRequest.headers.Authorization = `Bearer ${token}`;
          return axiosInstance(originalRequest);
        })
        .catch((queueError) => Promise.reject(queueError));
    }

    originalRequest._retry = true;
    isRefreshing = true;

    try {
      const { data } = await axios.post(
        `${import.meta.env.VITE_API_URL}${API_PATHS.REFRESH}`,
        { refresh: refreshToken },
        { headers: { 'Content-Type': 'application/json' } },
      );

      useAuthStore.getState().setTokens({
        access: data.access,
        refresh: data.refresh,
      });

      processQueue(null, data.access);
      originalRequest.headers.Authorization = `Bearer ${data.access}`;
      return axiosInstance(originalRequest);
    } catch (refreshError) {
      processQueue(refreshError, null);
      redirectToLogin();
      return Promise.reject(refreshError);
    } finally {
      isRefreshing = false;
    }
  },
);
