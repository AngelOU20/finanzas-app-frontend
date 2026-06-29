import { isCreditAccount } from '@/features/cuentas/utils';

import { TRANSACTION_KIND } from './constants';

/**
 * Formatea un monto decimal (string o number) con el símbolo de moneda
 * usando `Intl.NumberFormat`. Si la moneda no es soportada por Intl,
 * cae a un prefijo manual con el código.
 *
 * @param {string|number} amount - Monto, ej. `"350.50"`.
 * @param {string} currency - ISO 4217, ej. `"ARS"`.
 * @returns {string} Monto formateado.
 */
export function formatAmount(amount, currency = 'ARS') {
  const value = typeof amount === 'string' ? Number.parseFloat(amount) : amount;
  if (!Number.isFinite(value)) return '—';

  try {
    return new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
  } catch {
    const formatted = new Intl.NumberFormat('es-AR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
    return `${currency} ${formatted}`;
  }
}

/**
 * Devuelve el signo visual de la transacción según su tipo.
 * - INCOME → "+"
 * - EXPENSE → "-"
 * - TRANSFER → "" (sin signo, es flujo interno)
 *
 * @param {string} kind - `TRANSACTION_KIND`.
 * @returns {string} Prefijo a mostrar.
 */
export function getKindSign(kind) {
  if (kind === TRANSACTION_KIND.INCOME) return '+';
  if (kind === TRANSACTION_KIND.EXPENSE) return '-';
  return '';
}

/**
 * Color del monto en el row de la tabla según el tipo.
 * @param {string} kind - `TRANSACTION_KIND`.
 * @returns {string} Token MUI (`success.main`, `error.main`, etc.).
 */
export function getKindAmountColor(kind) {
  if (kind === TRANSACTION_KIND.INCOME) return 'success.main';
  if (kind === TRANSACTION_KIND.EXPENSE) return 'error.main';
  return 'text.primary';
}

/**
 * Calcula el saldo/deuda proyectado de una cuenta tras aplicarle una transacción.
 *
 * El backend actualiza `current_balance` atómicamente al crear/editar una
 * tx, pero el front no espera a que se invalide la query: usa esta función
 * para mostrar el balance esperado en el form (preview) y en el toast de
 * confirmación (UX inmediata).
 *
 * @param {object} account - Cuenta con `current_balance` (string o number).
 * @param {string|number} amount - Monto numérico (positivo).
 * @param {string} kind - `TRANSACTION_KIND`.
 * @param {'source'|'destination'} role - Rol de la cuenta en la tx:
 *   - `source`: cuenta `account` (origen del movimiento).
 *   - `destination`: cuenta `to_account` (solo TRANSFER).
 * @returns {{ current: number, next: number, delta: number }} Saldos/deudas.
 */
export function computeProjectedBalance(account, amount, kind, role = 'source') {
  const current = Number.parseFloat(account?.current_balance) || 0;
  const numericAmount = Number.parseFloat(amount) || 0;
  const isCredit = isCreditAccount(account);
  let next = current;

  if (role === 'source') {
    if (isCredit) {
      if (kind === TRANSACTION_KIND.INCOME) next = current - numericAmount;
      else if (kind === TRANSACTION_KIND.EXPENSE) next = current + numericAmount;
      else if (kind === TRANSACTION_KIND.TRANSFER) next = current + numericAmount;
    } else if (kind === TRANSACTION_KIND.INCOME) next = current + numericAmount;
    else if (kind === TRANSACTION_KIND.EXPENSE) next = current - numericAmount;
    else if (kind === TRANSACTION_KIND.TRANSFER) next = current - numericAmount;
  } else if (role === 'destination') {
    if (kind === TRANSACTION_KIND.TRANSFER) {
      next = isCredit ? current - numericAmount : current + numericAmount;
    }
  }

  return { current, next, delta: next - current };
}
