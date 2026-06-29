import { useQuery } from '@tanstack/react-query';

import { goalsApi } from '../api';

/**
 * Detalle de un objetivo con stats inyectados.
 *
 * @param {string|number} id - ID del objetivo.
 * @returns {object} Resultado de TanStack Query (deshabilitado si no hay id).
 */
export function useGoal(id) {
  return useQuery({
    queryKey: ['goals', 'detail', id],
    queryFn: () => goalsApi.get(id),
    enabled: !!id,
  });
}
