import * as yup from 'yup';

const DECIMAL_REGEX = /^\d+(\.\d{1,2})?$/;
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Schema de validación del aporte a un objetivo.
 *
 * Replica las reglas del backend (`/goals/{id}/contributions/`):
 * - `amount`: decimal positivo, hasta 2 decimales. String.
 * - `date`: requerido (default cliente: hoy). `YYYY-MM-DD`.
 * - `note`: opcional, máx 255.
 *
 * La moneda no se envía: el backend la deriva del goal padre (todo
 * aporte cuenta en la moneda del objetivo).
 */
export const contributionSchema = yup.object({
  amount: yup
    .string()
    .trim()
    .matches(DECIMAL_REGEX, 'Formato inválido. Ej: 100 o 100.50')
    .required('El monto es obligatorio')
    .test('positive', 'El monto debe ser mayor a 0', (value) => {
      if (!value) return false;
      return Number.parseFloat(value) > 0;
    }),
  date: yup
    .string()
    .matches(DATE_REGEX, 'Formato de fecha inválido')
    .required('La fecha es obligatoria'),
  note: yup.string().trim().max(255, 'Máximo 255 caracteres').default(''),
});
