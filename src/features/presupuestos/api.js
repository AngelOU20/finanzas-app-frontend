import { axiosInstance } from '@/utils/axiosInstance';

/**
 * Llamadas axios al módulo de presupuestos.
 *
 * Endpoints (backend `budgets/`):
 * - `GET    /budgets/`                          → listado (opt. `?month=YYYY-MM`, `?only_active=true`)
 * - `GET    /budgets/{id}/`                     → detalle (opt. `?month=YYYY-MM`)
 * - `POST   /budgets/`                          → crear
 * - `PATCH  /budgets/{id}/`                     → actualizar (incluye `is_active` para pausar)
 * - `DELETE /budgets/{id}/`                     → hard-delete
 * - `GET    /budgets/{id}/transactions/`        → tx que consumieron el presupuesto del mes
 *
 * Shape del response (la lista y el detalle incluyen los **campos
 * calculados** que el backend inyecta server-side):
 * ```
 * {
 *   id, user, category: { id, name, color, icon, kind },
 *   amount: "500.00",                     // string Decimal
 *   currency: "ARS",
 *   period_type: "MONTHLY",
 *   period_month: "2026-05",              // mes calculado
 *   warning_threshold: 80,
 *   is_active: true,
 *   consumed: "340.00",                   // string Decimal
 *   remaining: "160.00",                  // string Decimal (puede ser negativo)
 *   percent_used: 68.0,                   // float
 *   status: "ON_TRACK" | "WARNING" | "OVER",
 *   created_at, updated_at,
 * }
 * ```
 */
export const budgetsApi = {
  list: (params) => axiosInstance.get('/budgets/', { params }).then((r) => r.data),
  get: (id, params) =>
    axiosInstance.get(`/budgets/${id}/`, { params }).then((r) => r.data),
  create: (payload) => axiosInstance.post('/budgets/', payload).then((r) => r.data),
  update: (id, payload) =>
    axiosInstance.patch(`/budgets/${id}/`, payload).then((r) => r.data),
  remove: (id) => axiosInstance.delete(`/budgets/${id}/`).then((r) => r.data),
  getTransactions: (id, params) =>
    axiosInstance.get(`/budgets/${id}/transactions/`, { params }).then((r) => r.data),
};
