import { useMutation, useQueryClient } from '@tanstack/react-query';

import { categoriesApi } from '../api';

/**
 * Mutation para eliminar una categoría. Invalida la lista en éxito.
 *
 * @returns {object} Mutation de TanStack Query.
 */
export function useDeleteCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: categoriesApi.remove,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories', 'list'] });
    },
  });
}
