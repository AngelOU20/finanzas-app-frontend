import { useMutation, useQueryClient } from '@tanstack/react-query';

import { budgetsApi } from '../api';

/**
 * Mutation para editar un presupuesto. Invalida lista + detalle.
 *
 * Acepta cualquier campo editable: `amount`, `warning_threshold`,
 * `is_active` (pausar/reactivar), etc.
 *
 * @returns {object} Mutation de TanStack Query.
 */
export function useUpdateBudget() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }) => budgetsApi.update(id, payload),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['budgets', 'list'] });
      queryClient.invalidateQueries({ queryKey: ['budgets', 'detail', variables.id] });
    },
  });
}
