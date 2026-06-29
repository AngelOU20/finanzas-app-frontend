import { useMutation, useQueryClient } from '@tanstack/react-query';

import { goalsApi } from '../api';

/**
 * Mutation para editar un objetivo. Acepta cualquier campo editable —
 * pasar `is_archived: false` para desarchivar uno archivado.
 *
 * @returns {object} Mutation de TanStack Query.
 */
export function useUpdateGoal() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }) => goalsApi.update(id, payload),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['goals', 'list'] });
      queryClient.invalidateQueries({ queryKey: ['goals', 'detail', variables.id] });
    },
  });
}
