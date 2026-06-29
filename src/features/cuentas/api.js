import { axiosInstance } from '@/utils/axiosInstance';

/**
 * Llamadas axios al módulo de cuentas.
 *
 * Endpoints (backend `accounts/`):
 * - `GET    /accounts/`                  → listado (opt. `?type=` y `?include_archived=true`)
 * - `GET    /accounts/{id}/`             → detalle
 * - `POST   /accounts/`                  → crear
 * - `PATCH  /accounts/{id}/`             → actualizar (incluye `is_archived: false` para desarchivar)
 * - `DELETE /accounts/{id}/`             → soft-delete (`is_archived = true`)
 *
 * Shape del response:
 * ```
 * {
 *   id: number,
 *   name: string,
 *   type: 'BANK' | 'CASH' | 'CREDIT' | 'SAVINGS',
 *   currency: string,                     // ISO 4217
 *   initial_balance: string,              // saldo/deuda inicial como decimal string
 *   current_balance: string,              // saldo en cuentas normales; deuda en CREDIT
 *   credit_limit: string | null,          // solo CREDIT
 *   available_credit: string | null,      // solo CREDIT, derivado
 *   statement_day: number | null,         // solo CREDIT
 *   payment_due_day: number | null,       // solo CREDIT
 *   icon: string,
 *   color: string,                        // hex
 *   is_archived: boolean,
 *   created_at: string,
 *   updated_at: string
 * }
 * ```
 */
export const accountsApi = {
  list: (params) => axiosInstance.get('/accounts/', { params }).then((r) => r.data),
  get: (id) => axiosInstance.get(`/accounts/${id}/`).then((r) => r.data),
  create: (payload) => axiosInstance.post('/accounts/', payload).then((r) => r.data),
  update: (id, payload) =>
    axiosInstance.patch(`/accounts/${id}/`, payload).then((r) => r.data),
  archive: (id) => axiosInstance.delete(`/accounts/${id}/`).then((r) => r.data),
};
