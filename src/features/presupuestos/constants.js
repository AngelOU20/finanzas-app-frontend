/**
 * Estados que el backend computa para un presupuesto en base al consumo
 * y el `warning_threshold`. Server-side single source of truth — el
 * frontend solo mapea a labels y colores.
 *
 * - `ON_TRACK`: percent_used < warning_threshold
 * - `WARNING`:  warning_threshold ≤ percent_used < 100
 * - `OVER`:     percent_used ≥ 100
 */
export const BUDGET_STATUS = Object.freeze({
  ON_TRACK: 'ON_TRACK',
  WARNING: 'WARNING',
  OVER: 'OVER',
});

export const BUDGET_STATUS_LABEL = Object.freeze({
  [BUDGET_STATUS.ON_TRACK]: 'En curso',
  [BUDGET_STATUS.WARNING]: 'Cerca del límite',
  [BUDGET_STATUS.OVER]: 'Excedido',
});

/**
 * Token de color del theme MUI por status. Se usa en chips, progress
 * bars y texto resaltado. Mantener sync con los semánticos de Minimals
 * (`success` / `warning` / `error`).
 */
export const BUDGET_STATUS_COLOR = Object.freeze({
  [BUDGET_STATUS.ON_TRACK]: 'success',
  [BUDGET_STATUS.WARNING]: 'warning',
  [BUDGET_STATUS.OVER]: 'error',
});

/**
 * Períodos disponibles. El backend ya tiene el campo `period_type` con
 * estos 3 valores en mente, pero **solo MONTHLY está activo en MVP**.
 * Los otros se habilitan cuando el backend implemente la lógica de
 * cómputo para semanas/años.
 */
export const BUDGET_PERIOD = Object.freeze({
  MONTHLY: 'MONTHLY',
});

export const BUDGET_PERIOD_LABEL = Object.freeze({
  [BUDGET_PERIOD.MONTHLY]: 'Mensual',
});

/**
 * Default del slider/input de warning threshold en el formulario.
 * Coincide con el default del backend (80).
 */
export const DEFAULT_WARNING_THRESHOLD = 80;
export const MIN_WARNING_THRESHOLD = 1;
export const MAX_WARNING_THRESHOLD = 99;
