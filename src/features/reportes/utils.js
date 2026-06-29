import dayjs from 'dayjs';

import { RANGE_PRESET } from './constants';

const MONTH_NAMES_ES_SHORT = [
  'Ene',
  'Feb',
  'Mar',
  'Abr',
  'May',
  'Jun',
  'Jul',
  'Ago',
  'Sep',
  'Oct',
  'Nov',
  'Dic',
];

/**
 * Traduce un preset de rango a `{ date_from, date_to }` en formato
 * `YYYY-MM-DD`. Los rangos "Últimos N meses" terminan **hoy** y
 * arrancan al primer día del mes inicial. Los rangos "año" cubren el
 * año calendario completo.
 *
 * Para `CUSTOM` devuelve `null` — el caller debe usar las fechas que
 * el usuario eligió manualmente.
 *
 * @param {string} preset - Uno de `RANGE_PRESET`.
 * @returns {{ from: string, to: string }|null} Rango ISO o null para CUSTOM.
 */
export function getRangeFromPreset(preset) {
  const today = dayjs();
  const todayStr = today.format('YYYY-MM-DD');

  switch (preset) {
    case RANGE_PRESET.LAST_3M:
      return {
        from: today.subtract(2, 'month').startOf('month').format('YYYY-MM-DD'),
        to: todayStr,
      };
    case RANGE_PRESET.LAST_6M:
      return {
        from: today.subtract(5, 'month').startOf('month').format('YYYY-MM-DD'),
        to: todayStr,
      };
    case RANGE_PRESET.LAST_12M:
      return {
        from: today.subtract(11, 'month').startOf('month').format('YYYY-MM-DD'),
        to: todayStr,
      };
    case RANGE_PRESET.THIS_YEAR:
      return {
        from: today.startOf('year').format('YYYY-MM-DD'),
        to: todayStr,
      };
    case RANGE_PRESET.LAST_YEAR: {
      const lastYear = today.subtract(1, 'year');
      return {
        from: lastYear.startOf('year').format('YYYY-MM-DD'),
        to: lastYear.endOf('year').format('YYYY-MM-DD'),
      };
    }
    case RANGE_PRESET.CUSTOM:
    default:
      return null;
  }
}

/**
 * Devuelve un rango "anterior" de la misma longitud, terminado justo
 * antes del `from` actual. Sirve para calcular % de cambio
 * (este período vs anterior).
 *
 * @param {{ from: string, to: string }} range - Rango actual.
 * @returns {{ from: string, to: string }} Rango anterior, misma duración.
 */
export function getPreviousRange(range) {
  const from = dayjs(range.from);
  const to = dayjs(range.to);
  const days = to.diff(from, 'day') + 1;
  return {
    from: from.subtract(days, 'day').format('YYYY-MM-DD'),
    to: from.subtract(1, 'day').format('YYYY-MM-DD'),
  };
}

/**
 * Genera la lista de meses (`YYYY-MM`) cubiertos por el rango, en
 * orden cronológico. Útil para indexar buckets y para los labels del
 * eje X de los charts.
 *
 * @param {{ from: string, to: string }} range - Rango.
 * @returns {string[]} Lista de `YYYY-MM`.
 */
export function getMonthsInRange(range) {
  const months = [];
  let cursor = dayjs(range.from).startOf('month');
  const end = dayjs(range.to).startOf('month');
  while (cursor.isBefore(end) || cursor.isSame(end, 'month')) {
    months.push(cursor.format('YYYY-MM'));
    cursor = cursor.add(1, 'month');
  }
  return months;
}

/**
 * Convierte `YYYY-MM` al label corto en español ("May 2026"). Si el
 * rango es chico (≤ 1 año) recortamos al mes para ahorrar tinta.
 *
 * @param {string} ym - `YYYY-MM`.
 * @param {boolean} [withYear] - Incluir el año en el label.
 * @returns {string} Label.
 */
export function formatMonthLabel(ym, withYear = false) {
  if (!ym) return '';
  const [year, month] = ym.split('-');
  const monthName = MONTH_NAMES_ES_SHORT[Number.parseInt(month, 10) - 1] ?? month;
  return withYear ? `${monthName} ${year}` : monthName;
}

/**
 * Calcula la variación porcentual entre dos números. Si el "previo"
 * es 0, devuelve 100 si el actual es positivo o 0 si también es 0.
 *
 * @param {number} current - Valor actual.
 * @param {number} previous - Valor de referencia.
 * @returns {number} % de cambio (signed).
 */
export function computePercentChange(current, previous) {
  if (!previous) return current > 0 ? 100 : 0;
  return ((current - previous) / previous) * 100;
}

/**
 * Devuelve el `YYYY-MM` de una fecha ISO sin tocar timezone.
 * Necesario porque `new Date(iso)` puede tirarse 1 día atrás en
 * zonas con offset negativo.
 *
 * @param {string} isoDate - `YYYY-MM-DD`.
 * @returns {string} `YYYY-MM`.
 */
export function getYearMonthFromIsoDate(isoDate) {
  if (!isoDate) return '';
  return isoDate.slice(0, 7);
}
