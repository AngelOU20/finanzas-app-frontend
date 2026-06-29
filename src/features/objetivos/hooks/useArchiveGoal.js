import { useMutation, useQueryClient } from '@tanstack/react-query';

import { goalsApi } from '../api';

/**
 * Mutation para archivar (soft-delete) un objetivo. El backend marca
 * `is_archived = true` y la query principal lo oculta por default;
 * sigue accesible con `?include_archived=true`.
 *
 * Para desarchivar: usar `useUpdateGoal` con `{ is_archived: false }`.
 *
 * @returns {object} Mutation de TanStack Query.
 */
export function useArchiveGoal() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: goalsApi.archive,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['goals', 'list'] });
    },
  });
}
