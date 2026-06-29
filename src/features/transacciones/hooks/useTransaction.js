import { useQuery } from '@tanstack/react-query';

import { transactionsApi } from '../api';

/**
 * Detalle de una transacción por id.
 *
 * @param {string|number} id - Identificador de la transacción.
 * @returns {object} Resultado de TanStack Query.
 */
export function useTransaction(id) {
  return useQuery({
    queryKey: ['transactions', 'detail', id],
    queryFn: () => transactionsApi.get(id),
    enabled: Boolean(id),
  });
}
