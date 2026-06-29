/**
 * Tipos de transacción soportados por el backend.
 */
export const TRANSACTION_KIND = Object.freeze({
  INCOME: 'INCOME',
  EXPENSE: 'EXPENSE',
  TRANSFER: 'TRANSFER',
});

export const TRANSACTION_KIND_LABEL = Object.freeze({
  [TRANSACTION_KIND.INCOME]: 'Ingreso',
  [TRANSACTION_KIND.EXPENSE]: 'Gasto',
  [TRANSACTION_KIND.TRANSFER]: 'Transferencia',
});

/**
 * Color del Label/chip por kind, alineado con la convención de finanzas:
 * - INCOME → success (verde)
 * - EXPENSE → error (rojo)
 * - TRANSFER → info (neutro/azul)
 */
export const TRANSACTION_KIND_COLOR = Object.freeze({
  [TRANSACTION_KIND.INCOME]: 'success',
  [TRANSACTION_KIND.EXPENSE]: 'error',
  [TRANSACTION_KIND.TRANSFER]: 'info',
});

/**
 * Icono sugerido por tipo (usado en el form y en el row del table).
 */
export const TRANSACTION_KIND_ICON = Object.freeze({
  [TRANSACTION_KIND.INCOME]: 'arrow-up',
  [TRANSACTION_KIND.EXPENSE]: 'arrow-down',
  [TRANSACTION_KIND.TRANSFER]: 'archive',
});

/**
 * Máximo de tags por transacción (alineado con backend).
 */
export const MAX_TAGS_PER_TRANSACTION = 10;
export const MAX_TAG_LENGTH = 32;
