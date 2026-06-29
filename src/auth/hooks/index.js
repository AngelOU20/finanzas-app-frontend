import { useMemo } from 'react';

import { findAvatarById } from '@/config/avatars';
import { useMe } from '@/features/auth/hooks/useMe';

/**
 * Adapter para componentes copiados de Minimals que esperan
 * `useMockedUser`. Resuelve al usuario autenticado real (`/users/me/`)
 * y normaliza el shape:
 *
 * - `displayName`: compone `first_name + last_name` o fallback a username.
 * - `photoURL`: resuelve `user.avatar` (id `avatar-NN`) a la URL real
 *   del PNG/WEBP en `public/avatars/`. Si no hay avatar, `null`.
 * - Stubea con valores vacíos los campos extendidos del perfil
 *   mientras el backend no los devuelva. Cuando el backend los manda,
 *   el spread del user real los pisa.
 *
 * @returns {{ user: object|null }} Usuario autenticado o null.
 */
export function useMockedUser() {
  const { data: user } = useMe();

  const adapted = useMemo(() => {
    if (!user) return null;

    const displayName =
      [user.first_name, user.last_name].filter(Boolean).join(' ').trim() ||
      user.username ||
      '';

    return {
      // Stubs primero — los valores reales del user los pisan via spread
      phone_number: '',
      country: null,
      address: '',
      state: '',
      city: '',
      zip_code: '',
      about: '',
      is_public: false,
      ...user,
      displayName,
      photoURL: findAvatarById(user.avatar)?.src ?? null,
    };
  }, [user]);

  return { user: adapted };
}

export { useMe };
