import { ACCOUNT_TYPE } from '@/features/cuentas/constants';

/**
 * Formatea un monto decimal (string o number) con el símbolo de moneda
 * usando `Intl.NumberFormat`. Locale `es-AR` por default — funciona
 * bien con cualquier ISO 4217 que pasemos.
 *
 * @param {string|number} amount - Monto, ej. `"1500000.00"`.
 * @param {string} currency - ISO 4217, ej. `"ARS"`.
 * @returns {string} Monto formateado, ej. `"$ 1.500.000,00"`.
 */
export function formatBalance(amount, currency = 'ARS') {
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
    // Currency no soportado por Intl → fallback con prefijo manual
    const formatted = new Intl.NumberFormat('es-AR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
    return `${currency} ${formatted}`;
  }
}

/**
 * Convierte un decimal del backend a número para cálculos de UI.
 *
 * @param {string|number|null|undefined} amount - Decimal recibido.
 * @returns {number} Valor numérico o 0.
 */
export function parseMoney(amount) {
  const value = typeof amount === 'string' ? Number.parseFloat(amount) : amount;
  return Number.isFinite(value) ? value : 0;
}

/**
 * Indica si la cuenta es una tarjeta de crédito.
 *
 * @param {object} account - Cuenta del backend.
 * @returns {boolean} True si es CREDIT.
 */
export function isCreditAccount(account) {
  return account?.type === ACCOUNT_TYPE.CREDIT;
}

/**
 * Label del balance principal según el tipo de cuenta.
 *
 * @param {object} account - Cuenta del backend.
 * @returns {string} Label para UI.
 */
export function getAccountBalanceLabel(account) {
  return isCreditAccount(account) ? 'Deuda actual' : 'Saldo actual';
}

/**
 * Label del balance inicial según el tipo de cuenta.
 *
 * @param {object} account - Cuenta del backend.
 * @returns {string} Label para UI.
 */
export function getAccountInitialBalanceLabel(account) {
  return isCreditAccount(account) ? 'Deuda inicial' : 'Saldo inicial';
}

/**
 * Valor que aporta una cuenta al patrimonio/saldo neto.
 *
 * En tarjetas, `current_balance` es deuda; por eso resta.
 *
 * @param {object} account - Cuenta del backend.
 * @returns {number} Aporte neto.
 */
export function getAccountNetWorthAmount(account) {
  const balance = parseMoney(account?.current_balance);
  return isCreditAccount(account) ? -balance : balance;
}

/**
 * Crédito disponible de una tarjeta.
 *
 * Usa `available_credit` del backend si existe; si no, lo deriva en UI.
 *
 * @param {object} account - Cuenta del backend.
 * @returns {number|null} Crédito disponible o null si no aplica.
 */
export function getAvailableCredit(account) {
  if (!isCreditAccount(account)) return null;
  if (account.available_credit !== undefined && account.available_credit !== null) {
    return parseMoney(account.available_credit);
  }
  if (account.credit_limit === undefined || account.credit_limit === null) return null;
  return parseMoney(account.credit_limit) - parseMoney(account.current_balance);
}
