/**
 * Tipos de categoría según el backend.
 */
export const CATEGORY_KIND = Object.freeze({
  INCOME: 'INCOME',
  EXPENSE: 'EXPENSE',
});

export const CATEGORY_KIND_LABEL = Object.freeze({
  [CATEGORY_KIND.INCOME]: 'Ingreso',
  [CATEGORY_KIND.EXPENSE]: 'Gasto',
});

/**
 * Iconos que se pueden elegir al crear/editar una categoría. Las keys
 * son las que entiende el backend (deben estar también en
 * `@/icons/registry`).
 */
export const CATEGORY_ICON_OPTIONS = Object.freeze([
  'cart',
  'bus',
  'home',
  'heart',
  'game',
  'wallet',
  'money-bag',
  'briefcase',
  'chart',
  'tag',
  'food',
  'health',
  'card',
  'bank',
  'coin',
  'plus',
]);

/**
 * Paleta sugerida para la elección rápida de color al crear una
 * categoría. Reusa la paleta global (`@/config/colorPalette`) que
 * comparten también cuentas y objetivos para mantener consistencia
 * visual entre módulos.
 */
export { ENTITY_COLOR_OPTIONS as CATEGORY_COLOR_OPTIONS } from '@/config/colorPalette';

export const DEFAULT_CATEGORY_COLOR = '#00A76F';
export const DEFAULT_CATEGORY_ICON = 'tag';
