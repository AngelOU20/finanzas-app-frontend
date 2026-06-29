import { useQuery } from '@tanstack/react-query';

import { accountsApi } from '../api';

/**
 * Listado de cuentas del usuario.
 *
 * @param {object} [filters] - `{ type?, include_archived? }`.
 * @returns {object} Resultado de TanStack Query.
 */
export function useAccounts(filters) {
  return useQuery({
    queryKey: ['accounts', 'list', filters],
    queryFn: () => accountsApi.list(filters),
  });
}
