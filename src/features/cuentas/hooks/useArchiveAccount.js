import { useMutation, useQueryClient } from '@tanstack/react-query';

import { accountsApi } from '../api';

/**
 * Mutation para archivar (soft-delete) una cuenta. Invalida el listado
 * en éxito. Para desarchivar usar `useUpdateAccount` con
 * `{ is_archived: false }`.
 *
 * @returns {object} Mutation de TanStack Query.
 */
export function useArchiveAccount() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: accountsApi.archive,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['accounts', 'list'] });
    },
  });
}
