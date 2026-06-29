import { useMemo } from 'react';
import { useNavigate } from 'react-router';

/**
 * Hook que expone helpers de navegación con la API que esperan los
 * componentes copiados desde Minimals (`router.push`, `router.replace`,
 * `router.back`, `router.forward`, `router.reload`).
 *
 * @returns {object} API de navegación.
 */
export function useRouter() {
  const navigate = useNavigate();

  return useMemo(
    () => ({
      push: (href) => navigate(href),
      replace: (href) => navigate(href, { replace: true }),
      back: () => navigate(-1),
      forward: () => navigate(1),
      reload: () => window.location.reload(),
    }),
    [navigate],
  );
}
