import { useMutation } from '@tanstack/react-query';

import { authApi } from '@/features/auth/api';

/**
 * Hook para cambiar la contraseña del usuario autenticado.
 * No modifica la sesión: los tokens actuales siguen siendo válidos.
 *
 * @returns {object} Mutación de TanStack Query con `mutate`, `isPending`, `error`.
 */
export function useChangePassword() {
  return useMutation({
    mutationFn: authApi.changePassword,
  });
}
