import { API_PATHS } from '@/config/constants';
import { axiosInstance } from '@/utils/axiosInstance';

/**
 * Capa de acceso al recurso de autenticación del backend.
 * Centraliza todas las llamadas HTTP relacionadas con auth para que
 * los componentes y hooks no dependan directamente de axios.
 */
export const authApi = {
  /**
   * Crea una nueva cuenta de usuario.
   * @param {object} payload - Datos del registro.
   * @returns {Promise<object>} Respuesta con `{ message, user }`.
   */
  register: (payload) => axiosInstance.post(API_PATHS.REGISTER, payload).then((r) => r.data),

  /**
   * Autentica al usuario y obtiene los tokens JWT.
   * @param {object} credentials - `{ username, password }`.
   * @returns {Promise<object>} Respuesta con `{ access, refresh, user }`.
   */
  login: (credentials) => axiosInstance.post(API_PATHS.LOGIN, credentials).then((r) => r.data),

  /**
   * Invalida el refresh token (lo agrega a la blacklist).
   * @param {string} refresh - Refresh token activo.
   * @returns {Promise<void>}
   */
  logout: (refresh) => axiosInstance.post(API_PATHS.LOGOUT, { refresh }).then((r) => r.data),

  /**
   * Obtiene los datos del usuario autenticado.
   * @returns {Promise<object>} Datos del usuario actual.
   */
  me: () => axiosInstance.get(API_PATHS.ME).then((r) => r.data),

  /**
   * Actualiza campos del propio perfil.
   * Acepta cualquier subconjunto de `{ username, first_name, last_name,
   * avatar, phone_number, country, address, state, city, zip_code,
   * about, is_public }`.
   * @param {object} payload - Campos a actualizar.
   * @returns {Promise<object>} Usuario actualizado.
   */
  updateMe: (payload) => axiosInstance.patch(API_PATHS.ME, payload).then((r) => r.data),

  /**
   * Soft-delete de la cuenta del usuario autenticado.
   * El backend marca `is_active=False`, setea `deactivated_at` y
   * blacklistea todos los refresh tokens. Requiere reenviar la
   * contraseña actual como confirmación.
   * @param {string} password - Contraseña actual.
   * @returns {Promise<void>}
   */
  deleteMe: (password) =>
    axiosInstance.delete(API_PATHS.ME, { data: { password } }).then((r) => r.data),

  /**
   * Cambia la contraseña del usuario autenticado.
   * @param {object} payload - `{ old_password, new_password, new_password_confirm }`.
   * @returns {Promise<void>}
   */
  changePassword: (payload) =>
    axiosInstance.post(API_PATHS.CHANGE_PASSWORD, payload).then((r) => r.data),
};
