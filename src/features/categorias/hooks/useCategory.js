import { useQuery } from '@tanstack/react-query';

import { categoriesApi } from '../api';

/**
 * Detalle de una categoría por id.
 *
 * @param {string|number} id - Identificador de la categoría.
 * @returns {object} Resultado de TanStack Query.
 */
export function useCategory(id) {
  return useQuery({
    queryKey: ['categories', 'detail', id],
    queryFn: () => categoriesApi.get(id),
    enabled: Boolean(id),
  });
}
