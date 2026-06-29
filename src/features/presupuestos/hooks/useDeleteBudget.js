import { useMutation, useQueryClient } from '@tanstack/react-query';

import { budgetsApi } from '../api';

/**
 * Mutation para borrar (hard-delete) un presupuesto. Invalida la lista
 * en éxito. El backend elimina el registro definitivamente — para
 * "pausar sin perder configuración" usar `useUpdateBudget` con
 * `{ is_active: false }`.
 *
 * @returns {object} Mutation de TanStack Query.
 */
export function useDeleteBudget() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: budgetsApi.remove,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['budgets', 'list'] });
    },
  });
}
