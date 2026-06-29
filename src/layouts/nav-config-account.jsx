import { Iconify } from '@/components/iconify';
import { paths } from '@/routes/paths';

/**
 * Items del `AccountDrawer` (drawer que abre al hacer click en el
 * avatar del header). MOCK — futuro endpoint o derivado del rol.
 */
export const _account = [
  {
    label: 'Inicio',
    href: paths.dashboard.root,
    icon: <Iconify icon="solar:home-2-bold-duotone" />,
  },
  {
    label: 'Mi perfil',
    href: paths.dashboard.profile,
    icon: <Iconify icon="solar:user-rounded-bold-duotone" />,
  },
  {
    label: 'Seguridad',
    href: paths.dashboard.profile,
    icon: <Iconify icon="solar:shield-keyhole-bold-duotone" />,
  },
];
