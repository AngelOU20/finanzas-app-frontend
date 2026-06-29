import { axiosInstance } from '@/utils/axiosInstance';

/**
 * Llamadas axios al módulo de transacciones.
 *
 * Endpoints (backend `transactions/`):
 * - `GET    /transactions/`              → listado con filtros múltiples
 * - `GET    /transactions/{id}/`         → detalle
 * - `POST   /transactions/`              → crear (actualiza balances atómicamente)
 * - `PATCH  /transactions/{id}/`         → actualizar (reconcilia balances)
 * - `DELETE /transactions/{id}/`         → hard delete (revierte impacto en balances)
 *
 * Filtros del listado (todos opcionales, combinables):
 *   kind, category, account, month, year, date_from, date_to,
 *   amount_min, amount_max, tag, search
 *
 * Shape del response (FKs expandidas):
 * ```
 * {
 *   id: number,
 *   kind: 'INCOME' | 'EXPENSE' | 'TRANSFER',
 *   amount: string,           // decimal como string
 *   date: string,             // YYYY-MM-DD
 *   description: string,
 *   tags: string[],
 *   account: { id, name, type, currency, icon, color },
 *   to_account: { ... } | null,
 *   category: { id, name, kind, icon, color } | null,
 *   created_at: string,
 *   updated_at: string
 * }
 * ```
 */
export const transactionsApi = {
  list: (params) => axiosInstance.get('/transactions/', { params }).then((r) => r.data),
  get: (id) => axiosInstance.get(`/transactions/${id}/`).then((r) => r.data),
  create: (payload) => axiosInstance.post('/transactions/', payload).then((r) => r.data),
  update: (id, payload) =>
    axiosInstance.patch(`/transactions/${id}/`, payload).then((r) => r.data),
  remove: (id) => axiosInstance.delete(`/transactions/${id}/`).then((r) => r.data),
};
