import { useQuery } from '@tanstack/react-query';

import { categoriesApi } from '../api';

/**
 * Listado de categorías del usuario.
 *
 * @param {object} [filters] - Filtros opcionales (`{ kind }`).
 * @returns {object} Resultado de TanStack Query.
 */
export function useCategories(filters) {
  return useQuery({
    queryKey: ['categories', 'list', filters],
    queryFn: () => categoriesApi.list(filters),
  });
}
