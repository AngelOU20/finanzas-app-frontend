import { useMutation, useQueryClient } from '@tanstack/react-query';

import { budgetsApi } from '../api';

/**
 * Mutation para crear un presupuesto. Invalida la lista en éxito.
 *
 * @returns {object} Mutation de TanStack Query.
 */
export function useCreateBudget() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: budgetsApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['budgets', 'list'] });
    },
  });
}
