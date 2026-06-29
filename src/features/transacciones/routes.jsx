import { lazy } from 'react';

const TransactionsListPage = lazy(() => import('./pages/TransactionsListPage'));
const TransactionFormPage = lazy(() => import('./pages/TransactionFormPage'));

/**
 * Rutas del módulo `transacciones`.
 *
 * - `/transacciones`               → tabla con KPIs + filtros + paginación
 * - `/transacciones/nueva`         → form de creación (toggle tipo)
 * - `/transacciones/:id/editar`    → form de edición (carga detalle)
 *
 * Las rutas matchean los paths que el backend devuelve en el menú
 * dinámico (`navigation`).
 */
export const transaccionesRoutes = {
  path: 'transacciones',
  children: [
    { index: true, Component: TransactionsListPage },
    { path: 'nueva', Component: TransactionFormPage },
    { path: ':id/editar', Component: TransactionFormPage },
  ],
};
