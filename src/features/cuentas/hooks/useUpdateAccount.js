import { useMutation, useQueryClient } from '@tanstack/react-query';

import { accountsApi } from '../api';

/**
 * Mutation para actualizar una cuenta. También sirve para desarchivar
 * (`{ is_archived: false }`). Invalida lista y detalle en éxito.
 *
 * @returns {object} Mutation de TanStack Query.
 */
export function useUpdateAccount() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }) => accountsApi.update(id, payload),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['accounts', 'list'] });
      queryClient.invalidateQueries({
        queryKey: ['accounts', 'detail', variables.id],
      });
    },
  });
}
