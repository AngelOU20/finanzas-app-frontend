import { useQuery } from '@tanstack/react-query';

import { goalsApi } from '../api';

/**
 * Historial completo de aportes de un objetivo (orden por fecha desc).
 *
 * @param {string|number} goalId - ID del objetivo.
 * @returns {object} Resultado de TanStack Query.
 */
export function useGoalContributions(goalId) {
  return useQuery({
    queryKey: ['goals', 'contributions', goalId],
    queryFn: () => goalsApi.listContributions(goalId),
    enabled: !!goalId,
  });
}
