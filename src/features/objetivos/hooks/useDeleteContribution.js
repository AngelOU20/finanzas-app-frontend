import { useMutation, useQueryClient } from '@tanstack/react-query';

import { goalsApi } from '../api';

/**
 * Mutation para revertir un aporte. El backend resta el monto de
 * `current_amount` atómicamente y borra la fila.
 *
 * @returns {object} Mutation de TanStack Query.
 */
export function useDeleteContribution() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ goalId, contributionId }) =>
      goalsApi.deleteContribution(goalId, contributionId),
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
