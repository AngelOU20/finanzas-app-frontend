import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router';

import { ROUTES } from '@/config/constants';
import { authApi } from '@/features/auth/api';
import { useAuthStore } from '@/stores/auth.store';

/**
 * Hook para desactivar (soft-delete) la propia cuenta.
 *
 * Pide la contraseña actual al backend (`DELETE /users/me/`) para
 * confirmar la operación. Si el backend responde `204`:
 *   1. Limpia el store de auth (`clearSession`).
 *   2. Limpia la caché de TanStack Query (queries quedan stale).
 *   3. Redirige al `/login`.
 *
 * Después del 204 cualquier request con el access token actual va a
 * fallar con `401` (el backend chequea `is_active`), pero ya estamos
 * fuera y los tokens viejos no sirven.
 *
 * @returns {object} Mutation de TanStack Query con `mutate({ password })`.
 */
export function useDeleteMe() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const clearSession = useAuthStore((state) => state.clearSession);

  return useMutation({
    mutationFn: ({ password }) => authApi.deleteMe(password),
    onSuccess: () => {
      clearSession();
      queryClient.clear();
      navigate(ROUTES.LOGIN, { replace: true });
    },
  });
}
