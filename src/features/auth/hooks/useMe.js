import { useQuery } from '@tanstack/react-query';
import { useEffect } from 'react';

import { QUERY_KEYS } from '@/config/constants';
import { authApi } from '@/features/auth/api';
import { useAuthStore } from '@/stores/auth.store';

/**
 * Hook para obtener los datos del usuario autenticado.
 * Solo se ejecuta si hay sesión activa. Sincroniza el resultado con el
 * store para mantener `user` actualizado tras un refresco de página.
 *
 * @returns {object} Resultado de la query con `data`, `isLoading`, `error`.
 */
export function useMe() {
  const isAuthenticated = useAuthStore((state) => Boolean(state.accessToken));
  const setUser = useAuthStore((state) => state.setUser);

  const query = useQuery({
    queryKey: QUERY_KEYS.AUTH_ME,
    queryFn: authApi.me,
    enabled: isAuthenticated,
    staleTime: 1000 * 60 * 5,
  });

  useEffect(() => {
    if (query.data) {
      setUser(query.data);
    }
  }, [query.data, setUser]);

  return query;
}
