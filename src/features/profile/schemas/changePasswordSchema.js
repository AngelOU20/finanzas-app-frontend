import * as yup from 'yup';

const MIN_PASSWORD_LENGTH = 10;

/**
 * Schema de validación para el formulario de cambio de contraseña.
 * Refleja las validaciones del backend Django: longitud mínima de 10
 * caracteres, confirmación coincidente, contraseña nueva distinta de
 * la actual.
 */
export const changePasswordSchema = yup.object({
  old_password: yup.string().required('Ingresa tu contraseña actual'),
  new_password: yup
    .string()
    .required('Ingresa una nueva contraseña')
    .min(MIN_PASSWORD_LENGTH, `Mínimo ${MIN_PASSWORD_LENGTH} caracteres`)
    .notOneOf([yup.ref('old_password')], 'Debe ser distinta de la actual'),
  new_password_confirm: yup
    .string()
    .required('Confirma la nueva contraseña')
    .oneOf([yup.ref('new_password')], 'Las contraseñas no coinciden'),
});
