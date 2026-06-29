import { useQuery } from '@tanstack/react-query';

import { budgetsApi } from '../api';

/**
 * Detalle de un presupuesto con campos calculados (consumo, status).
 *
 * @param {string|number} id - ID del presupuesto.
 * @param {object} [params] - Query params (`{ month: 'YYYY-MM' }`).
 * @returns {object} Resultado de TanStack Query (deshabilitado si no hay `id`).
 */
export function useBudget(id, params) {
  return useQuery({
    queryKey: ['budgets', 'detail', id, params],
    queryFn: () => budgetsApi.get(id, params),
    enabled: !!id,
  });
}
