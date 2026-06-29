import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router';

import { ROUTES } from '@/config/constants';
import { authApi } from '@/features/auth/api';
import { useAuthStore } from '@/stores/auth.store';

/**
 * Hook para cerrar sesión.
 * Envía el refresh token al backend (para que entre a la blacklist),
 * limpia el store local y la cache de React Query, y redirige al login.
 * La limpieza se hace SIEMPRE, aunque la llamada HTTP falle (porque
 * el usuario ya quiere salir).
 *
 * @returns {object} Mutación de TanStack Query con `mutate`, `isPending`.
 */
export function useLogout() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const refreshToken = useAuthStore((state) => state.refreshToken);
  const clearSession = useAuthStore((state) => state.clearSession);

  const finalize = () => {
    clearSession();
    queryClient.clear();
    navigate(ROUTES.LOGIN, { replace: true });
  };

  return useMutation({
    mutationFn: () => {
      if (!refreshToken) {
        return Promise.resolve();
      }
      return authApi.logout(refreshToken);
    },
    onSuccess: finalize,
    onError: finalize,
  });
}
