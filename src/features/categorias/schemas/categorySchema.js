import * as yup from 'yup';

import { CATEGORY_KIND } from '@/features/categorias/constants';

const HEX_COLOR_REGEX = /^#[0-9A-Fa-f]{6}$/;

/**
 * Schema de validación del formulario de categoría.
 * Replica las validaciones del backend:
 * - `name` requerido (unicidad la valida el backend → 400).
 * - `kind` enum INCOME/EXPENSE.
 * - `icon` requerido (string libre, pero la UI ofrece un set conocido).
 * - `color` hex `#RRGGBB`.
 */
export const categorySchema = yup.object({
  name: yup
    .string()
    .trim()
    .min(1, 'El nombre es obligatorio')
    .max(80, 'El nombre no puede tener más de 80 caracteres')
    .required('El nombre es obligatorio'),
  kind: yup
    .string()
    .oneOf(Object.values(CATEGORY_KIND), 'Tipo inválido')
    .required('El tipo es obligatorio'),
  icon: yup.string().trim().required('Elegí un icono'),
  color: yup
    .string()
    .matches(HEX_COLOR_REGEX, 'El color debe estar en formato #RRGGBB')
    .required('El color es obligatorio'),
});
