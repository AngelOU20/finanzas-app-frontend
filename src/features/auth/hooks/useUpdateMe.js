import { useMutation, useQueryClient } from '@tanstack/react-query';

import { QUERY_KEYS } from '@/config/constants';
import { authApi } from '@/features/auth/api';

/**
 * Mutation para actualizar el perfil del usuario autenticado.
 * Acepta un payload parcial con cualquier combinación de
 * `{ username, first_name, last_name, avatar }`.
 *
 * En éxito invalida la query `['auth', 'me']` para que todos los
 * componentes que muestran datos del usuario (header, drawer, profile)
 * se refresquen al instante.
 *
 * @returns {object} Mutation de TanStack Query.
 */
export function useUpdateMe() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: authApi.updateMe,
    onSuccess: (updatedUser) => {
      queryClient.setQueryData(QUERY_KEYS.AUTH_ME, updatedUser);
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.AUTH_ME });
    },
  });
}
