/**
 * Tipos de cuenta soportados por el backend (`BANK | CASH | CREDIT | SAVINGS`).
 */
export const ACCOUNT_TYPE = Object.freeze({
  BANK: 'BANK',
  CASH: 'CASH',
  CREDIT: 'CREDIT',
  SAVINGS: 'SAVINGS',
});

export const ACCOUNT_TYPE_LABEL = Object.freeze({
  [ACCOUNT_TYPE.BANK]: 'Bancaria',
  [ACCOUNT_TYPE.CASH]: 'Efectivo',
  [ACCOUNT_TYPE.CREDIT]: 'Tarjeta de crédito',
  [ACCOUNT_TYPE.SAVINGS]: 'Ahorro',
});

/**
 * Icono sugerido por defecto para cada tipo de cuenta. El usuario
 * puede sobreescribirlo al crear/editar.
 */
export const ACCOUNT_TYPE_ICON = Object.freeze({
  [ACCOUNT_TYPE.BANK]: 'bank',
  [ACCOUNT_TYPE.CASH]: 'cash',
  [ACCOUNT_TYPE.CREDIT]: 'credit-card',
  [ACCOUNT_TYPE.SAVINGS]: 'piggy-bank',
});

/**
 * Monedas comunes en el contexto LATAM + globales. La lista no es
 * exclusiva — el backend acepta cualquier ISO 4217 alpha-3 en
 * mayúsculas. Esta es solo una shortlist para el selector.
 */
export const COMMON_CURRENCIES = Object.freeze([
  { code: 'ARS', label: 'Peso argentino (ARS)' },
  { code: 'USD', label: 'Dólar estadounidense (USD)' },
  { code: 'EUR', label: 'Euro (EUR)' },
  { code: 'BRL', label: 'Real brasileño (BRL)' },
  { code: 'CLP', label: 'Peso chileno (CLP)' },
  { code: 'COP', label: 'Peso colombiano (COP)' },
  { code: 'MXN', label: 'Peso mexicano (MXN)' },
  { code: 'PEN', label: 'Sol peruano (PEN)' },
  { code: 'UYU', label: 'Peso uruguayo (UYU)' },
]);

/**
 * Iconos elegibles al crear/editar una cuenta. Subset del registry
 * global, orientado a finanzas.
 */
export const ACCOUNT_ICON_OPTIONS = Object.freeze([
  'wallet',
  'bank',
  'cash',
  'credit-card',
  'piggy-bank',
  'card',
  'coin',
  'money-bag',
  'briefcase',
  'chart',
]);

/**
 * Paleta de colores reusa la global (`@/config/colorPalette`) para que
 * categorías, cuentas y objetivos sean visualmente consistentes.
 */
export { ENTITY_COLOR_OPTIONS as ACCOUNT_COLOR_OPTIONS } from '@/config/colorPalette';

export const DEFAULT_ACCOUNT_COLOR = '#00A76F';
export const DEFAULT_ACCOUNT_CURRENCY = 'ARS';
