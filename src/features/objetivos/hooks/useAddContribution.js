import { useMutation, useQueryClient } from '@tanstack/react-query';

import { goalsApi } from '../api';

/**
 * Mutation para registrar un aporte a un objetivo. El backend actualiza
 * `current_amount` atómicamente (delta + `select_for_update`).
 *
 * Invalida:
 * - Lista de goals (para que `current_amount` actualizado se refleje)
 * - Detalle del goal (idem)
 * - Lista de contributions del goal (la nueva aparece)
 *
 * @returns {object} Mutation de TanStack Query.
 */
export function useAddContribution() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ goalId, payload }) =>
      goalsApi.addContribution(goalId, payload),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['goals', 'list'] });
      queryClient.invalidateQueries({
        queryKey: ['goals', 'detail', variables.goalId],
      });
      queryClient.invalidateQueries({
        queryKey: ['goals', 'contributions', variables.goalId],
      });
    },
  });
}
