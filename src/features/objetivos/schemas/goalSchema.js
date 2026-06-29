import * as yup from 'yup';

const CURRENCY_REGEX = /^[A-Z]{3}$/;
const DECIMAL_REGEX = /^\d+(\.\d{1,2})?$/;
const HEX_COLOR_REGEX = /^#[0-9A-Fa-f]{6}$/;
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Schema de validación del formulario de objetivo.
 *
 * Replica las reglas del backend (`/goals/`):
 * - `name`: requerido, máx 128 chars.
 * - `description`: opcional.
 * - `target_amount`: decimal positivo, hasta 2 decimales. String.
 * - `currency`: ISO 4217.
 * - `target_date`: opcional. `YYYY-MM-DD`.
 * - `icon`: opcional.
 * - `color`: opcional, hex `#RRGGBB`.
 * - `linked_account`: opcional, ID numérico de una cuenta del usuario.
 *
 * `current_amount` NO se valida acá — es read-only en la API y solo se
 * actualiza vía aportes.
 */
export const goalSchema = yup.object({
  name: yup
    .string()
    .trim()
    .min(1, 'El nombre es obligatorio')
    .max(128, 'Máximo 128 caracteres')
    .required('El nombre es obligatorio'),
  description: yup.string().trim().max(2000, 'Máximo 2000 caracteres').default(''),
  target_amount: yup
    .string()
    .trim()
    .matches(DECIMAL_REGEX, 'Formato inválido. Ej: 5000 o 5000.50')
    .required('El monto objetivo es obligatorio')
    .test('positive', 'El monto debe ser mayor a 0', (value) => {
      if (!value) return false;
      return Number.parseFloat(value) > 0;
    }),
  currency: yup
    .string()
    .matches(CURRENCY_REGEX, 'Debe ser un código ISO 4217 (3 letras, ej. ARS, USD)')
    .required('La moneda es obligatoria'),
  target_date: yup
    .string()
    .nullable()
    .transform((value) => (value === '' ? null : value))
    .matches(DATE_REGEX, {
      message: 'Formato inválido (YYYY-MM-DD)',
      excludeEmptyString: true,
    })
    .default(null),
  icon: yup.string().trim().default(''),
  color: yup
    .string()
    .matches(HEX_COLOR_REGEX, 'El color debe estar en formato #RRGGBB')
    .default(''),
  linked_account: yup
    .number()
    .nullable()
    .transform((value, originalValue) =>
      originalValue === '' || originalValue === null ? null : value,
    )
    .default(null),
});
