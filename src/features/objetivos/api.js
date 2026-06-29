import { axiosInstance } from '@/utils/axiosInstance';

/**
 * Llamadas axios al módulo de objetivos.
 *
 * Endpoints (backend `goals/`):
 *
 * Objetivos:
 * - `GET    /goals/`                              → listado (opt. `?include_archived=true`)
 * - `GET    /goals/{id}/`                         → detalle (con stats)
 * - `POST   /goals/`                              → crear
 * - `PATCH  /goals/{id}/`                         → actualizar (`is_archived` para soft-delete inverse)
 * - `DELETE /goals/{id}/`                         → soft-delete (archive)
 *
 * Aportes:
 * - `GET    /goals/{id}/contributions/`           → historial (orden -date)
 * - `POST   /goals/{id}/contributions/`           → crear aporte
 * - `DELETE /goals/{id}/contributions/{cid}/`     → revertir aporte
 *
 * Shape del response de un Goal (con stats inyectados):
 * ```
 * {
 *   id, user, name, description,
 *   target_amount: "5000.00",            // string Decimal
 *   currency: "USD",
 *   current_amount: "3100.00",           // string Decimal (read-only)
 *   target_date: "2026-12-31" | null,
 *   icon, color,
 *   linked_account: { id, name, type, currency, icon, color } | null,
 *   is_archived: boolean,
 *   // Stats:
 *   is_completed: boolean,
 *   remaining: "1900.00",                // string Decimal (clamped >= 0)
 *   percent_completed: 62.0,             // float (capeado a 100)
 *   months_remaining: 7 | null,          // null si sin target_date
 *   monthly_pace_needed: "271.43" | null,
 *   on_track: true | false | null,
 *   created_at, updated_at,
 * }
 * ```
 */
export const goalsApi = {
  list: (params) => axiosInstance.get('/goals/', { params }).then((r) => r.data),
  get: (id) => axiosInstance.get(`/goals/${id}/`).then((r) => r.data),
  create: (payload) => axiosInstance.post('/goals/', payload).then((r) => r.data),
  update: (id, payload) =>
    axiosInstance.patch(`/goals/${id}/`, payload).then((r) => r.data),
  archive: (id) => axiosInstance.delete(`/goals/${id}/`).then((r) => r.data),

  listContributions: (goalId) =>
    axiosInstance.get(`/goals/${goalId}/contributions/`).then((r) => r.data),
  addContribution: (goalId, payload) =>
    axiosInstance.post(`/goals/${goalId}/contributions/`, payload).then((r) => r.data),
  deleteContribution: (goalId, contributionId) =>
    axiosInstance
      .delete(`/goals/${goalId}/contributions/${contributionId}/`)
      .then((r) => r.data),
};
