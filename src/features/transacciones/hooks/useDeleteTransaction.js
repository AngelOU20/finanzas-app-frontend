import { useMutation, useQueryClient } from '@tanstack/react-query';

import { transactionsApi } from '../api';

/**
 * Mutation para eliminar una transacción. Hard delete — el backend
 * revierte el impacto en balances al borrar la fila.
 *
 * @returns {object} Mutation de TanStack Query.
 */
export function useDeleteTransaction() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: transactionsApi.remove,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transactions', 'list'] });
      queryClient.invalidateQueries({ queryKey: ['accounts', 'list'] });
    },
  });
}
