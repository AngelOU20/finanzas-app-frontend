import { useQuery } from '@tanstack/react-query';

import { budgetsApi } from '../api';

/**
 * Transacciones que consumen un presupuesto en el mes pedido. Usado en
 * `BudgetDetailPage` para mostrar el desglose de qué tx armaron el
 * `consumed` actual.
 *
 * @param {string|number} id - ID del presupuesto.
 * @param {object} [params] - Query params (`{ month: 'YYYY-MM' }`).
 * @returns {object} Resultado de TanStack Query.
 */
export function useBudgetTransactions(id, params) {
  return useQuery({
    queryKey: ['budgets', 'transactions', id, params],
    queryFn: () => budgetsApi.getTransactions(id, params),
    enabled: !!id,
  });
}
