import { useMutation, useQueryClient } from '@tanstack/react-query';

import { accountsApi } from '../api';

/**
 * Mutation para crear una cuenta nueva. Invalida la lista en éxito.
 *
 * @returns {object} Mutation de TanStack Query.
 */
export function useCreateAccount() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: accountsApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['accounts', 'list'] });
    },
  });
}
