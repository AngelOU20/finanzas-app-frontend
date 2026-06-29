import { useMutation } from '@tanstack/react-query';

import { authApi } from '@/features/auth/api';

/**
 * Hook para registrar un nuevo usuario.
 * El backend devuelve el usuario creado pero no inicia sesión: el flujo
 * espera que el usuario haga login después.
 *
 * @returns {object} Mutación de TanStack Query con `mutate`, `isPending`, `error`.
 */
export function useRegister() {
  return useMutation({
    mutationFn: authApi.register,
  });
}
