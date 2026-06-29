import * as yup from 'yup';

/**
 * Schema de validación para el formulario de login.
 * Solo verifica que ambos campos estén presentes; la validación de
 * credenciales correctas la hace el backend.
 */
export const loginSchema = yup.object({
  username: yup.string().trim().required('El usuario es obligatorio'),
  password: yup.string().required('La contraseña es obligatoria'),
});
