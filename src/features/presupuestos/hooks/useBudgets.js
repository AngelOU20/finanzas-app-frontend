import { useQuery } from '@tanstack/react-query';

import { budgetsApi } from '../api';

/**
 * Listado de presupuestos del usuario para un mes específico.
 *
 * @param {object} [filters] - Filtros opcionales `{ month, only_active }`.
 *   - `month`: `YYYY-MM`. Si no se pasa, el backend usa el mes actual.
 *   - `only_active`: `true` para ocultar pausados.
 * @returns {object} Resultado de TanStack Query.
 */
export function useBudgets(filters) {
  return useQuery({
    queryKey: ['budgets', 'list', filters],
    queryFn: () => budgetsApi.list(filters),
  });
}
