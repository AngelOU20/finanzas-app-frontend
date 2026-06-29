import { useQuery } from '@tanstack/react-query';

import { accountsApi } from '../api';

/**
 * Detalle de una cuenta por id.
 *
 * @param {string|number} id - Identificador de la cuenta.
 * @returns {object} Resultado de TanStack Query.
 */
export function useAccount(id) {
  return useQuery({
    queryKey: ['accounts', 'detail', id],
    queryFn: () => accountsApi.get(id),
    enabled: Boolean(id),
  });
}
