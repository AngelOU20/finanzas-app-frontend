import { useLocation } from 'react-router';

/**
 * Hook que devuelve el `pathname` actual del router.
 * Adapter de la API esperada por componentes copiados desde Minimals.
 *
 * @returns {string} Ruta actual.
 */
export function usePathname() {
  const { pathname } = useLocation();
  return pathname;
}
