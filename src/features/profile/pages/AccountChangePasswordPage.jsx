import { AccountChangePasswordView } from '@/sections/account/view';

/**
 * Página "Security" del perfil — cambio de contraseña.
 * Por ahora la vista de Minimals (envía a su mock). Más adelante se
 * cablea contra `POST /users/change-password/` reemplazando el
 * `onSubmit` interno o sustituyendo por nuestro `ChangePasswordCard`.
 *
 * @returns {JSX.Element} Vista.
 */
export default function AccountChangePasswordPage() {
  return <AccountChangePasswordView />;
}
