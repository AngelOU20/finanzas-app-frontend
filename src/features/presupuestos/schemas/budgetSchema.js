import * as yup from 'yup';

import {
  BUDGET_PERIOD,
  MAX_WARNING_THRESHOLD,
  MIN_WARNING_THRESHOLD,
} from '@/features/presupuestos/constants';

const CURRENCY_REGEX = /^[A-Z]{3}$/;
const DECIMAL_REGEX = /^\d+(\.\d{1,2})?$/;

/**
 * Schema de validación del formulario de presupuesto.
 *
 * Replica las reglas del backend (`/budgets/`):
 * - `category`: ID de categoría EXPENSE (el backend rechaza INCOME).
 * - `amount`: decimal positivo, hasta 2 decimales. El frontend manda
 *   string para no perder precisión vs `Decimal` del backend.
 * - `currency`: ISO 4217 (3 letras mayúsculas).
 * - `period_type`: solo MONTHLY en MVP.
 * - `warning_threshold`: entero `1-99`.
 * - `is_active`: bool — controla si el presupuesto está pausado.
 *
 * Constraint de unicidad **(user, category, period_type)** la valida el
 * backend con 400 → se mapea con `parseBackendError` a `setError`.
 */
export const budgetSchema = yup.object({
  category: yup
    .number()
    .typeError('La categoría es obligatoria')
    .required('La categoría es obligatoria'),
  amount: yup
    .string()
    .trim()
    .matches(DECIMAL_REGEX, 'Formato inválido. Ej: 500 o 500.50')
    .required('El monto es obligatorio')
    .test('positive', 'El monto debe ser mayor a 0', (value) => {
      if (!value) return false;
      return Number.parseFloat(value) > 0;
    }),
  currency: yup
    .string()
    .matches(CURRENCY_REGEX, 'Debe ser un código ISO 4217 (3 letras, ej. ARS, USD)')
    .required('La moneda es obligatoria'),
  period_type: yup
    .string()
    .oneOf(Object.values(BUDGET_PERIOD), 'Período inválido')
    .default(BUDGET_PERIOD.MONTHLY),
  warning_threshold: yup
    .number()
    .typeError('Debe ser un número entero')
    .integer('Debe ser un número entero')
    .min(MIN_WARNING_THRESHOLD, `Mínimo ${MIN_WARNING_THRESHOLD}`)
    .max(MAX_WARNING_THRESHOLD, `Máximo ${MAX_WARNING_THRESHOLD}`)
    .required('El umbral es obligatorio'),
  is_active: yup.boolean().default(true),
});
