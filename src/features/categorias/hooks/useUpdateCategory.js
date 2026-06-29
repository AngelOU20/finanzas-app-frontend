import { useMutation, useQueryClient } from '@tanstack/react-query';

import { categoriesApi } from '../api';

/**
 * Mutation para actualizar una categoría existente. Invalida lista y
 * detalle en éxito.
 *
 * @returns {object} Mutation de TanStack Query.
 */
export function useUpdateCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }) => categoriesApi.update(id, payload),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['categories', 'list'] });
      queryClient.invalidateQueries({
        queryKey: ['categories', 'detail', variables.id],
      });
    },
  });
}
