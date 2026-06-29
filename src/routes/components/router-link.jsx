import { Link } from 'react-router';

/**
 * Wrapper sobre `<Link>` de react-router que acepta la prop `href`
 * en lugar de `to`, para mantener compatibilidad con componentes MUI
 * (`<Link component={RouterLink} href={...} />`).
 *
 * @param {object} props - Props del componente.
 * @param {string} props.href - URL destino.
 * @returns {JSX.Element} Link de react-router.
 */
export function RouterLink({ href, ref, ...other }) {
  return <Link ref={ref} to={href} {...other} />;
}
