import { useMutation, useQueryClient } from '@tanstack/react-query';

import { goalsApi } from '../api';

/**
 * Mutation para crear un objetivo. Invalida la lista en éxito.
 *
 * @returns {object} Mutation de TanStack Query.
 */
export function useCreateGoal() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: goalsApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['goals', 'list'] });
    },
  });
}
