import { removeLastSlash } from 'minimal-shared/utils';

import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';

import { paths } from '@/routes/paths';
import { usePathname } from '@/routes/hooks';
import { RouterLink } from '@/routes/components';

import { DashboardContent } from '@/layouts/dashboard';

import { Iconify } from '@/components/iconify';
import { CustomBreadcrumbs } from '@/components/custom-breadcrumbs';

// ----------------------------------------------------------------------

/**
 * Items de navegación del perfil. Cada tab apunta a una ruta hija de
 * `/profile`. El orden refleja el flujo: datos personales primero,
 * seguridad al final.
 */
const NAV_ITEMS = [
  {
    label: 'General',
    icon: <Iconify width={24} icon="solar:user-id-bold" />,
    href: paths.dashboard.user.account,
  },
  {
    label: 'Notificaciones',
    icon: <Iconify width={24} icon="solar:bell-bing-bold" />,
    href: `${paths.dashboard.user.account}/notifications`,
  },
  {
    label: 'Redes sociales',
    icon: <Iconify width={24} icon="solar:share-bold" />,
    href: `${paths.dashboard.user.account}/socials`,
  },
  {
    label: 'Seguridad',
    icon: <Iconify width={24} icon="ic:round-vpn-key" />,
    href: `${paths.dashboard.user.account}/change-password`,
  },
];

// ----------------------------------------------------------------------

/**
 * Layout de las páginas de perfil. Renderiza el encabezado con
 * breadcrumbs y la fila de tabs; los hijos se montan debajo via
 * `<Outlet />` desde `ProfileLayoutPage`.
 *
 * @param {object} props - Props del componente.
 * @param {React.ReactNode} props.children - Contenido de la subpágina.
 * @returns {JSX.Element} Layout con tabs.
 */
export function AccountLayout({ children, ...other }) {
  const pathname = usePathname();

  return (
    <DashboardContent {...other}>
      <CustomBreadcrumbs
        heading="Mi cuenta"
        links={[
          { name: 'Inicio', href: paths.dashboard.root },
          { name: 'Perfil' },
        ]}
        sx={{ mb: 3 }}
      />

      <Tabs value={removeLastSlash(pathname)} sx={{ mb: { xs: 3, md: 5 } }}>
        {NAV_ITEMS.map((tab) => (
          <Tab
            component={RouterLink}
            key={tab.href}
            label={tab.label}
            icon={tab.icon}
            value={tab.href}
            href={tab.href}
          />
        ))}
      </Tabs>

      {children}
    </DashboardContent>
  );
}
