import * as yup from 'yup';

const MIN_PASSWORD_LENGTH = 10;

/**
 * Schema de validación para el formulario de registro.
 * Refleja las validaciones del backend: longitud mínima de 10 caracteres,
 * confirmación coincidente, email con formato válido.
 */
export const registerSchema = yup.object({
  username: yup
    .string()
    .trim()
    .min(3, 'El usuario debe tener al menos 3 caracteres')
    .required('El usuario es obligatorio'),
  first_name: yup.string().trim().required('El nombre es obligatorio'),
  last_name: yup.string().trim().required('El apellido es obligatorio'),
  email: yup
    .string()
    .trim()
    .email('El email no es válido')
    .required('El email es obligatorio'),
  password: yup
    .string()
    .min(MIN_PASSWORD_LENGTH, `La contraseña debe tener al menos ${MIN_PASSWORD_LENGTH} caracteres`)
    .required('La contraseña es obligatoria'),
  password_confirm: yup
    .string()
    .oneOf([yup.ref('password')], 'Las contraseñas no coinciden')
    .required('Confirma la contraseña'),
});
