import { useQuery } from '@tanstack/react-query';

import { transactionsApi } from '../api';

/**
 * Listado de transacciones con filtros.
 *
 * @param {object} [filters] - Cualquier combinación de:
 *   `{ kind, category, account, month, year, date_from, date_to,
 *      amount_min, amount_max, tag, search, include_hidden }`.
 *
 *   Por default el backend **excluye** las transacciones con
 *   `is_hidden=true`. Pasar `include_hidden: true` para traerlas.
 *   Los saldos de cuenta y consumo de presupuestos las contabilizan
 *   siempre — el flag es puramente cosmético para el listado.
 * @returns {object} Resultado de TanStack Query.
 */
export function useTransactions(filters) {
  return useQuery({
    queryKey: ['transactions', 'list', filters],
    queryFn: () => transactionsApi.list(filters),
  });
}
