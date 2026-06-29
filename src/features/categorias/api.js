import { axiosInstance } from '@/utils/axiosInstance';

/**
 * Llamadas axios al módulo de categorías.
 *
 * Endpoints (backend `categories/`):
 * - `GET    /categories/`        → listado (opt. `?kind=INCOME|EXPENSE`)
 * - `GET    /categories/{id}/`   → detalle
 * - `POST   /categories/`        → crear
 * - `PATCH  /categories/{id}/`   → actualizar
 * - `DELETE /categories/{id}/`   → eliminar
 *
 * Schema del response (compartido con request en POST/PATCH):
 * ```
 * {
 *   id: number,
 *   name: string,
 *   kind: 'INCOME' | 'EXPENSE',
 *   icon: string,            // key del icon registry
 *   color: string,           // hex `#RRGGBB`
 *   created_at: string,      // ISO 8601
 *   updated_at: string
 * }
 * ```
 */
export const categoriesApi = {
  list: (params) => axiosInstance.get('/categories/', { params }).then((r) => r.data),
  get: (id) => axiosInstance.get(`/categories/${id}/`).then((r) => r.data),
  create: (payload) => axiosInstance.post('/categories/', payload).then((r) => r.data),
  update: (id, payload) =>
    axiosInstance.patch(`/categories/${id}/`, payload).then((r) => r.data),
  remove: (id) => axiosInstance.delete(`/categories/${id}/`).then((r) => r.data),
};
