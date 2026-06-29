/**
 * Iconos sugeridos para un objetivo. Subset del registry orientado a
 * metas comunes (viajes, ahorro, hogar, etc).
 */
export const GOAL_ICON_OPTIONS = Object.freeze([
  'target',
  'piggy-bank',
  'wallet',
  'money-bag',
  'briefcase',
  'home',
  'heart',
  'game',
  'food',
  'health',
  'chart',
  'card',
]);

/**
 * Paleta sugerida — comparte el set global con cuentas y categorías
 * (`@/config/colorPalette`) para consistencia entre módulos.
 */
export { ENTITY_COLOR_OPTIONS as GOAL_COLOR_OPTIONS } from '@/config/colorPalette';

export const DEFAULT_GOAL_COLOR = '#1877F2';
export const DEFAULT_GOAL_ICON = 'target';

/**
 * Estados visuales derivados de los stats del backend. NO se persisten —
 * el front los calcula a partir de `is_completed` + `on_track`.
 *
 * - `COMPLETED`: la meta se cumplió.
 * - `ON_TRACK`: el progreso real va igual o por delante del lineal.
 * - `BEHIND`: el progreso real va atrasado respecto del lineal.
 * - `OPEN`: sin `target_date` → no se puede evaluar ritmo.
 */
export const GOAL_VISUAL_STATUS = Object.freeze({
  COMPLETED: 'COMPLETED',
  ON_TRACK: 'ON_TRACK',
  BEHIND: 'BEHIND',
  OPEN: 'OPEN',
});

export const GOAL_STATUS_LABEL = Object.freeze({
  [GOAL_VISUAL_STATUS.COMPLETED]: 'Completado',
  [GOAL_VISUAL_STATUS.ON_TRACK]: 'En ritmo',
  [GOAL_VISUAL_STATUS.BEHIND]: 'Atrasado',
  [GOAL_VISUAL_STATUS.OPEN]: 'Sin fecha',
});

export const GOAL_STATUS_COLOR = Object.freeze({
  [GOAL_VISUAL_STATUS.COMPLETED]: 'success',
  [GOAL_VISUAL_STATUS.ON_TRACK]: 'info',
  [GOAL_VISUAL_STATUS.BEHIND]: 'warning',
  [GOAL_VISUAL_STATUS.OPEN]: 'default',
});
