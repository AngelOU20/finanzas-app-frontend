import { useMutation } from '@tanstack/react-query';

import { useAuthStore } from '@/stores/auth.store';
import { authApi } from '@/features/auth/api';

/**
 * Hook para autenticar al usuario.
 * En éxito guarda la sesión completa (tokens y datos del usuario) en el
 * store de auth. El componente que lo consume es responsable de redirigir.
 *
 * @returns {object} Mutación de TanStack Query con `mutate`, `isPending`, `error`.
 */
export function useLogin() {
  const setSession = useAuthStore((state) => state.setSession);

  return useMutation({
    mutationFn: authApi.login,
    onSuccess: (data) => {
      setSession({
        user: data.user,
        access: data.access,
        refresh: data.refresh,
      });
    },
  });
}
