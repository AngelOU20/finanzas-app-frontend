import { useMutation, useQueryClient } from '@tanstack/react-query';

import { categoriesApi } from '../api';

/**
 * Mutation para crear una categoría nueva. Invalida la lista en éxito.
 *
 * @returns {object} Mutation de TanStack Query.
 */
export function useCreateCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: categoriesApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories', 'list'] });
    },
  });
}
