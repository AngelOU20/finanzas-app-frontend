import { QueryClient } from '@tanstack/react-query';

const STALE_TIME_MS = 1000 * 60 * 2;
const GC_TIME_MS = 1000 * 60 * 10;
const MAX_RETRIES = 2;

/**
 * Determina si una query debe reintentarse en caso de error.
 * Solo se reintentan errores 5xx (problemas del servidor); los 4xx
 * son problemas del cliente y reintentar no los soluciona.
 *
 * @param {number} failureCount - Número de intentos previos fallidos.
 * @param {Error} error - Error retornado por la query (axios error).
 * @returns {boolean} `true` si se debe reintentar.
 */
const retryOnServerError = (failureCount, error) => {
  const status = error?.response?.status;
  if (status && status >= 400 && status < 500) {
    return false;
  }
  return failureCount < MAX_RETRIES;
};

/**
 * Cliente global de TanStack Query con configuración para una app de finanzas.
 *
 * - `staleTime` de 2 minutos: balances y movimientos no cambian a cada segundo.
 * - `refetchOnWindowFocus`: re-verifica al volver a la pestaña.
 * - Mutaciones nunca se reintentan automáticamente: las operaciones sobre
 *   dinero deben fallar de manera explícita y ser re-disparadas por el usuario.
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: STALE_TIME_MS,
      gcTime: GC_TIME_MS,
      retry: retryOnServerError,
      refetchOnWindowFocus: true,
      refetchOnReconnect: true,
    },
    mutations: {
      retry: 0,
    },
  },
});
