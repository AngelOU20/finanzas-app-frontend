import {
  GOAL_STATUS_COLOR,
  GOAL_STATUS_LABEL,
  GOAL_VISUAL_STATUS,
} from './constants';

/**
 * Deriva un status visual ("Completado / En ritmo / Atrasado / Sin fecha")
 * a partir de los stats del backend.
 *
 * @param {object} goal - Goal con `is_completed` y `on_track`.
 * @returns {string} `GOAL_VISUAL_STATUS`.
 */
export function getGoalVisualStatus(goal) {
  if (!goal) return GOAL_VISUAL_STATUS.OPEN;
  if (goal.is_completed) return GOAL_VISUAL_STATUS.COMPLETED;
  if (goal.on_track === null || goal.on_track === undefined) {
    return GOAL_VISUAL_STATUS.OPEN;
  }
  return goal.on_track ? GOAL_VISUAL_STATUS.ON_TRACK : GOAL_VISUAL_STATUS.BEHIND;
}

/**
 * Color del theme para el status visual.
 *
 * @param {string} status - `GOAL_VISUAL_STATUS`.
 * @returns {string} Token MUI.
 */
export function getStatusColor(status) {
  return GOAL_STATUS_COLOR[status] ?? 'default';
}

/**
 * Label en español para el status visual.
 *
 * @param {string} status - `GOAL_VISUAL_STATUS`.
 * @returns {string} Texto.
 */
export function getStatusLabel(status) {
  return GOAL_STATUS_LABEL[status] ?? status;
}

/**
 * Trae el `percent_completed` capado a [0, 100] como número entero.
 *
 * @param {object} goal - Goal del backend.
 * @returns {number} 0-100.
 */
export function getPercentRounded(goal) {
  const value = Number.parseFloat(goal?.percent_completed ?? 0);
  if (!Number.isFinite(value)) return 0;
  if (value < 0) return 0;
  if (value > 100) return 100;
  return Math.round(value);
}

/**
 * Formatea `target_date` ("YYYY-MM-DD") como "31 dic 2026". Devuelve
 * vacío si no hay fecha.
 *
 * @param {string|null} targetDate - Fecha ISO.
 * @returns {string} Fecha formateada.
 */
export function formatTargetDate(targetDate) {
  if (!targetDate) return '';
  const d = new Date(`${targetDate}T00:00:00`);
  return d.toLocaleDateString('es-AR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

/**
 * Frase humana para el "meses restantes": "2 años y 3 meses", "11 meses",
 * "menos de 1 mes". Acepta null cuando no hay fecha.
 *
 * @param {number|null} months - `months_remaining` del backend.
 * @returns {string} Frase legible.
 */
export function formatMonthsRemaining(months) {
  if (months === null || months === undefined) return '';
  if (months < 1) return 'Menos de 1 mes';
  if (months === 1) return '1 mes';
  if (months < 12) return `${months} meses`;
  const years = Math.floor(months / 12);
  const rest = months % 12;
  const yLabel = years === 1 ? '1 año' : `${years} años`;
  if (rest === 0) return yLabel;
  return `${yLabel} y ${rest === 1 ? '1 mes' : `${rest} meses`}`;
}
