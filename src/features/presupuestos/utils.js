import dayjs from 'dayjs';

import {
  BUDGET_STATUS,
  BUDGET_STATUS_COLOR,
  BUDGET_STATUS_LABEL,
} from './constants';

/**
 * Color del theme para un status de presupuesto.
 *
 * @param {string} status - `BUDGET_STATUS`.
 * @returns {string} Token de color MUI (`'success' | 'warning' | 'error'`).
 */
export function getStatusColor(status) {
  return BUDGET_STATUS_COLOR[status] ?? 'default';
}

/**
 * Label en español de un status de presupuesto.
 *
 * @param {string} status - `BUDGET_STATUS`.
 * @returns {string} Texto humano.
 */
export function getStatusLabel(status) {
  return BUDGET_STATUS_LABEL[status] ?? status;
}

/**
 * Devuelve los días restantes del mes especificado (o el mes actual
 * si no se pasa argumento). Si el mes ya pasó, devuelve 0.
 *
 * @param {string} [periodMonth] - Mes en formato `YYYY-MM`.
 * @returns {number} Días restantes (≥ 0).
 */
export function getDaysRemainingInMonth(periodMonth) {
  const target = periodMonth ? dayjs(`${periodMonth}-01`) : dayjs();
  const today = dayjs();
  const endOfMonth = target.endOf('month');
  if (endOfMonth.isBefore(today, 'day')) return 0;
  return endOfMonth.diff(today, 'day') + 1;
}

const MONTH_NAMES_ES = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
];

/**
 * Convierte un `YYYY-MM` a un label legible en español ("Mayo 2026").
 * Usa un array local de meses para no depender de cargar `dayjs/locale/es`
 * globalmente.
 *
 * @param {string} periodMonth - Mes en formato `YYYY-MM`.
 * @returns {string} Mes en español, capitalizado.
 */
export function formatPeriodMonth(periodMonth) {
  if (!periodMonth) return '';
  const parsed = dayjs(`${periodMonth}-01`);
  if (!parsed.isValid()) return periodMonth;
  return `${MONTH_NAMES_ES[parsed.month()]} ${parsed.year()}`;
}

/**
 * Devuelve el `YYYY-MM` del mes actual (cliente local).
 *
 * @returns {string} `YYYY-MM`.
 */
export function getCurrentMonth() {
  return dayjs().format('YYYY-MM');
}

/**
 * Suma o resta meses a un `YYYY-MM` y devuelve el resultado.
 *
 * @param {string} periodMonth - Mes en formato `YYYY-MM`.
 * @param {number} delta - Meses a sumar (puede ser negativo).
 * @returns {string} `YYYY-MM`.
 */
export function shiftMonth(periodMonth, delta) {
  return dayjs(`${periodMonth}-01`).add(delta, 'month').format('YYYY-MM');
}

/**
 * Capa visual del progreso. El backend ya devuelve `percent_used` sin
 * cap, lo que es útil para mostrar "120% — excedido", pero las barras
 * no pueden superar 100. Esta función capea para la barra y deja el
 * número crudo para el texto.
 *
 * @param {number} percent - `percent_used` del backend.
 * @returns {number} Valor en `[0, 100]` para la barra.
 */
export function capPercent(percent) {
  const value = Number(percent) || 0;
  if (value < 0) return 0;
  if (value > 100) return 100;
  return value;
}

/**
 * Helper para saber si un status es "preocupante" (warning u over).
 * Útil para destacar visualmente.
 *
 * @param {string} status - `BUDGET_STATUS`.
 * @returns {boolean}
 */
export function isAttentionStatus(status) {
  return status === BUDGET_STATUS.WARNING || status === BUDGET_STATUS.OVER;
}
