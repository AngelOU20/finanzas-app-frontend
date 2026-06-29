import { useQuery } from '@tanstack/react-query';

import { Iconify } from '@/components/iconify';
import { resolveIcon } from '@/icons/registry';

import { navMenuMock } from '../mock';

const NAV_MENU_QUERY_KEY = ['nav', 'menu'];

/**
 * Cuando es `true`, `useNavMenu` fetchea desde `GET /menu/` (con filtro
 * de rol server-side). `navMenuMock` se mantiene como `placeholderData`
 * para evitar flash en la primera carga.
 *
 * Si en algún momento conviene apagar el backend (ej. el endpoint cae),
 * basta con flipear este flag a `false` y la app sigue funcionando con
 * el menú local.
 */
const USE_BACKEND_MENU = true;

/**
 * Transforma cada item del menú reemplazando el icono string
 * (`'wallet'`) por el JSX correspondiente (`<Iconify icon="solar:..." />`).
 * Se ejecuta dentro de `select` para que los consumidores reciban la
 * data lista para renderizar.
 *
 * @param {object} item - Item del menú con `icon` como string.
 * @returns {object} Item con `icon` como ReactNode.
 */
const hydrateNavItem = (item) => ({
  ...item,
  icon: item.icon ? <Iconify icon={resolveIcon(item.icon)} width={24} /> : null,
  children: item.children?.map(hydrateNavItem),
});

const hydrateNavData = (data) =>
  data.map((group) => ({
    ...group,
    items: group.items.map(hydrateNavItem),
  }));

/**
 * Hook que devuelve el menú lateral del dashboard.
 *
 * Estrategia:
 * - Si `USE_BACKEND_MENU` está activo, fetchea `GET /menu/` (backend
 *   filtra por rol — frontend NO filtra).
 * - Si no, devuelve `navMenuMock` localmente.
 *
 * En ambos casos, `select` hidrata los iconos string a JSX antes de
 * entregar los datos al consumidor.
 *
 * @returns {{ data: Array, isLoading: boolean, ... }} Resultado de TanStack Query.
 */
export function useNavMenu() {
  return useQuery({
    queryKey: NAV_MENU_QUERY_KEY,
    queryFn: async () => {
      if (USE_BACKEND_MENU) {
        const { navApi } = await import('../api');
        return navApi.getMenu();
      }
      return navMenuMock;
    },
    staleTime: 1000 * 60 * 30,
    gcTime: 1000 * 60 * 60,
    placeholderData: navMenuMock,
    select: hydrateNavData,
  });
}
