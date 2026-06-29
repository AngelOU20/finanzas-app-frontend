import dayjs from 'dayjs';
import * as yup from 'yup';

import {
  MAX_TAGS_PER_TRANSACTION,
  MAX_TAG_LENGTH,
  TRANSACTION_KIND,
} from '@/features/transacciones/constants';

const AMOUNT_REGEX = /^\d+(\.\d{1,2})?$/;

/**
 * Schema de validación del formulario de transacción.
 *
 * Replica las validaciones cruzadas del backend:
 * - `kind = INCOME/EXPENSE` → `category` requerida, `to_account` debe ser null.
 * - `kind = TRANSFER` → `category` debe ser null, `to_account` requerida y distinta de `account`.
 * - El amount es siempre positivo (el signo lo determina el kind).
 * - Tags: máx 10 strings de 32 chars c/u.
 */
export const transactionSchema = yup.object({
  kind: yup
    .string()
    .oneOf(Object.values(TRANSACTION_KIND), 'Tipo inválido')
    .required('El tipo es obligatorio'),
  amount: yup
    .string()
    .matches(AMOUNT_REGEX, 'Formato inválido (ej. 1500.50)')
    .test(
      'positive',
      'El monto debe ser mayor a 0',
      (value) => Number.parseFloat(value) > 0,
    )
    .required('El monto es obligatorio'),
  date: yup
    .mixed()
    .test('valid-date', 'Fecha inválida', (value) => {
      if (!value) return false;
      return dayjs(value).isValid();
    })
    .required('La fecha es obligatoria'),
  account: yup
    .number()
    .typeError('Elegí una cuenta')
    .required('La cuenta es obligatoria'),
  category: yup
    .number()
    .nullable()
    .when('kind', {
      is: (kind) => kind === TRANSACTION_KIND.INCOME || kind === TRANSACTION_KIND.EXPENSE,
      then: (schema) =>
        schema
          .typeError('Elegí una categoría')
          .required('La categoría es obligatoria para ingresos y gastos'),
      otherwise: (schema) => schema.notRequired(),
    }),
  to_account: yup
    .number()
    .nullable()
    .when('kind', {
      is: TRANSACTION_KIND.TRANSFER,
      then: (schema) =>
        schema
          .typeError('Elegí la cuenta destino')
          .required('La cuenta destino es obligatoria en transferencias')
          .test(
            'different-from-source',
            'La cuenta destino debe ser distinta de la origen',
            function notSameAccount(value) {
              return value !== this.parent.account;
            },
          ),
      otherwise: (schema) => schema.notRequired(),
    }),
  description: yup
    .string()
    .trim()
    .max(255, 'Máximo 255 caracteres')
    .default(''),
  tags: yup
    .array()
    .of(
      yup
        .string()
        .trim()
        .max(MAX_TAG_LENGTH, `Cada tag puede tener máximo ${MAX_TAG_LENGTH} caracteres`),
    )
    .max(MAX_TAGS_PER_TRANSACTION, `Máximo ${MAX_TAGS_PER_TRANSACTION} tags`)
    .default([]),
  // Flag cosmético: oculta la tx del listado principal por default. NO
  // afecta balances de cuentas ni consumo de presupuestos — el backend
  // sigue contabilizándola.
  is_hidden: yup.boolean().default(false),
});
