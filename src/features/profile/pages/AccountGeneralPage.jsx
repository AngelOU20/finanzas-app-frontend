import { AccountGeneralView } from '@/sections/account/view';

/**
 * Página "General" del perfil — datos personales, avatar, ubicación.
 * Wrapper sobre `AccountGeneralView` de Minimals (formulario zod + RHF).
 *
 * @returns {JSX.Element} Vista.
 */
export default function AccountGeneralPage() {
  return <AccountGeneralView />;
}
