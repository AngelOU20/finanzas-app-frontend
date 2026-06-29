import { useMutation, useQueryClient } from '@tanstack/react-query';

import { transactionsApi } from '../api';

/**
 * Mutation para crear una transacción. En éxito invalida:
 * - Lista de transacciones (la nueva debe aparecer)
 * - Lista de cuentas (su `current_balance` cambió en el backend)
 *
 * @returns {object} Mutation de TanStack Query.
 */
export function useCreateTransaction() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: transactionsApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transactions', 'list'] });
      queryClient.invalidateQueries({ queryKey: ['accounts', 'list'] });
    },
  });
}
