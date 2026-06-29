import { useQuery } from '@tanstack/react-query';

import { goalsApi } from '../api';

/**
 * Listado de objetivos del usuario.
 *
 * @param {object} [filters] - Filtros opcionales (`{ include_archived }`).
 * @returns {object} Resultado de TanStack Query.
 */
export function useGoals(filters) {
  return useQuery({
    queryKey: ['goals', 'list', filters],
    queryFn: () => goalsApi.list(filters),
  });
}
