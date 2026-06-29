import { axiosInstance } from '@/utils/axiosInstance';

/**
 * Llamadas axios para el menú de navegación.
 *
 * Endpoint esperado en backend:
 * - `GET /api/v0/menu/` → devuelve el menú **ya filtrado por rol** del
 *   usuario autenticado. Frontend NO filtra por rol, el backend devuelve
 *   solo lo que el usuario puede ver.
 *
 * Forma esperada de la respuesta (array de secciones):
 * ```
 * [
 *   {
 *     subheader: "General",
 *     items: [
 *       { title, path, icon, caption?, info?, disabled?, children? },
 *       ...
 *     ]
 *   },
 *   ...
 * ]
 * ```
 */
export const navApi = {
  getMenu: () => axiosInstance.get('/menu/').then((res) => res.data),
};
