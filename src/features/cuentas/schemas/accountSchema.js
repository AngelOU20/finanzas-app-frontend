import * as yup from 'yup';

import { ACCOUNT_TYPE } from '@/features/cuentas/constants';

const CURRENCY_REGEX = /^[A-Z]{3}$/;
const HEX_COLOR_REGEX = /^#[0-9A-Fa-f]{6}$/;

/**
 * Schema de validación del formulario de cuenta.
 * Replica las validaciones del backend (`/accounts/`):
 *
 * - `name`: requerido, máx 64 chars (unicidad por usuario la verifica
 *   el backend → 400).
 * - `type`: enum BANK/CASH/CREDIT/SAVINGS.
 * - `currency`: ISO 4217 (3 letras mayúsculas).
 * - `initial_balance`: decimal con 2 decimales. Aceptamos string para
 *   evitar pérdida de precisión (`Decimal` lado backend).
 *   En tarjetas representa deuda inicial.
 * - `credit_limit`, `statement_day`, `payment_due_day`: requeridos solo
 *   para tarjetas de crédito.
 * - `icon`: opcional.
 * - `color`: opcional, hex `#RRGGBB`.
 */
export const accountSchema = yup.object({
  name: yup
    .string()
    .trim()
    .min(1, 'El nombre es obligatorio')
    .max(64, 'Máximo 64 caracteres')
    .required('El nombre es obligatorio'),
  type: yup
    .string()
    .oneOf(Object.values(ACCOUNT_TYPE), 'Tipo inválido')
    .required('El tipo es obligatorio'),
  currency: yup
    .string()
    .matches(CURRENCY_REGEX, 'Debe ser un código ISO 4217 (3 letras, ej. ARS, USD)')
    .required('La moneda es obligatoria'),
  initial_balance: yup
    .string()
    .matches(/^-?\d+(\.\d{1,2})?$/, 'Formato inválido. Ej: 1500000 o 1500000.50')
    .test(
      'credit-initial-balance-positive',
      'La deuda inicial no puede ser negativa',
      function validateCreditInitialBalance(value) {
        if (this.parent.type !== ACCOUNT_TYPE.CREDIT) return true;
        return (Number.parseFloat(value) || 0) >= 0;
      },
    )
    .test(
      'credit-initial-balance-under-limit',
      'La deuda inicial no puede superar la línea de crédito',
      function validateCreditInitialBalanceLimit(value) {
        if (this.parent.type !== ACCOUNT_TYPE.CREDIT) return true;
        const debt = Number.parseFloat(value) || 0;
        const limit = Number.parseFloat(this.parent.credit_limit) || 0;
        return limit <= 0 || debt <= limit;
      },
    )
    .default('0'),
  credit_limit: yup.string().when('type', {
    is: ACCOUNT_TYPE.CREDIT,
    then: (schema) =>
      schema
        .required('La línea de crédito es obligatoria')
        .matches(/^\d+(\.\d{1,2})?$/, 'Formato inválido. Ej: 5000 o 5000.50')
        .test(
          'credit-limit-positive',
          'La línea de crédito debe ser mayor a 0',
          (value) => (Number.parseFloat(value) || 0) > 0,
        ),
    otherwise: (schema) => schema.nullable().default(null),
  }),
  statement_day: yup.mixed().when('type', {
    is: ACCOUNT_TYPE.CREDIT,
    then: () =>
      yup
        .number()
        .typeError('El día de cierre es obligatorio')
        .integer('Debe ser un día entero')
        .min(1, 'Debe estar entre 1 y 31')
        .max(31, 'Debe estar entre 1 y 31')
        .required('El día de cierre es obligatorio'),
    otherwise: () => yup.mixed().nullable().default(null),
  }),
  payment_due_day: yup.mixed().when('type', {
    is: ACCOUNT_TYPE.CREDIT,
    then: () =>
      yup
        .number()
        .typeError('El día de pago es obligatorio')
        .integer('Debe ser un día entero')
        .min(1, 'Debe estar entre 1 y 31')
        .max(31, 'Debe estar entre 1 y 31')
        .required('El día de pago es obligatorio'),
    otherwise: () => yup.mixed().nullable().default(null),
  }),
  icon: yup.string().trim().default(''),
  color: yup
    .string()
    .matches(HEX_COLOR_REGEX, 'El color debe estar en formato #RRGGBB')
    .default(''),
});
