/**
 * Presets de rango temporal para los reportes. Cada uno se traduce a un
 * `{ date_from, date_to }` con `getRangeFromPreset` en `utils.js`.
 *
 * - `LAST_3M`, `LAST_6M`, `LAST_12M`: ventana móvil terminada hoy.
 * - `THIS_YEAR`, `LAST_YEAR`: año calendario completo.
 * - `CUSTOM`: el usuario elige `date_from` y `date_to` a mano.
 */
export const RANGE_PRESET = Object.freeze({
  LAST_3M: 'LAST_3M',
  LAST_6M: 'LAST_6M',
  LAST_12M: 'LAST_12M',
  THIS_YEAR: 'THIS_YEAR',
  LAST_YEAR: 'LAST_YEAR',
  CUSTOM: 'CUSTOM',
});

export const RANGE_PRESET_LABEL = Object.freeze({
  [RANGE_PRESET.LAST_3M]: 'Últimos 3 meses',
  [RANGE_PRESET.LAST_6M]: 'Últimos 6 meses',
  [RANGE_PRESET.LAST_12M]: 'Últimos 12 meses',
  [RANGE_PRESET.THIS_YEAR]: 'Este año',
  [RANGE_PRESET.LAST_YEAR]: 'Año anterior',
  [RANGE_PRESET.CUSTOM]: 'Personalizado',
});

/**
 * Preset que arranca seleccionado al entrar a la página.
 */
export const DEFAULT_RANGE_PRESET = RANGE_PRESET.LAST_6M;

/**
 * Top N categorías que se muestran en los donuts; el resto se agrupa
 * en una porción "Otros" para no saturar la visualización.
 */
export const TOP_CATEGORIES_COUNT = 6;

/**
 * Color del slot "Otros" en los donuts de top categorías cuando hay
 * más de `TOP_CATEGORIES_COUNT`.
 */
export const OTHERS_COLOR = '#919EAB';
