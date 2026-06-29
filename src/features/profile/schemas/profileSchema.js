import * as yup from 'yup';

const USERNAME_REGEX = /^[\w.@+-]+$/;

/**
 * Schema de validación del formulario de edición de perfil.
 * Replica los validadores del backend: username con regex de Django y
 * unicidad (la verifica el backend devolviendo `400` si ya existe).
 */
export const profileSchema = yup.object({
  username: yup
    .string()
    .trim()
    .min(3, 'El usuario debe tener al menos 3 caracteres')
    .max(150, 'El usuario no puede tener más de 150 caracteres')
    .matches(USERNAME_REGEX, 'Solo letras, números y los caracteres . @ + - _')
    .required('El usuario es obligatorio'),
  first_name: yup
    .string()
    .trim()
    .max(150, 'El nombre no puede tener más de 150 caracteres')
    .default(''),
  last_name: yup
    .string()
    .trim()
    .max(150, 'El apellido no puede tener más de 150 caracteres')
    .default(''),
});
