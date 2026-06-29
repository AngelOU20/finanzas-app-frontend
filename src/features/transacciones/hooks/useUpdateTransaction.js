import { useMutation, useQueryClient } from '@tanstack/react-query';

import { transactionsApi } from '../api';

/**
 * Mutation para actualizar una transacción. El backend reconcilia
 * los balances atómicamente (revierte el viejo, aplica el nuevo).
 *
 * @returns {object} Mutation de TanStack Query.
 */
export function useUpdateTransaction() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }) => transactionsApi.update(id, payload),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['transactions', 'list'] });
      queryClient.invalidateQueries({
        queryKey: ['transactions', 'detail', variables.id],
      });
      queryClient.invalidateQueries({ queryKey: ['accounts', 'list'] });
    },
  });
}
