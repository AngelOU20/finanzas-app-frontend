import { Iconify } from '@/components/iconify';
import { paths } from '@/routes/paths';

/**
 * Helper para envolver un nombre de icono Iconify en JSX.
 * @param {string} name - Nombre del icono (`set:id`).
 * @returns {JSX.Element} Componente Iconify.
 */
const icon = (name) => <Iconify icon={name} width={24} />;

const ICONS = {
  dashboard: icon('solar:home-2-bold-duotone'),
  profile: icon('solar:user-rounded-bold-duotone'),
  accounts: icon('solar:wallet-2-bold-duotone'),
  transactions: icon('solar:money-bag-bold-duotone'),
  categories: icon('solar:tag-horizontal-bold-duotone'),
  budgets: icon('solar:chart-2-bold-duotone'),
  reports: icon('solar:chart-square-bold-duotone'),
  goals: icon('solar:target-bold-duotone'),
};

/**
 * Configuración del menú lateral del dashboard.
 *
 * MOCK temporal — se reemplazará por la respuesta de un endpoint del
 * backend (ej. `GET /menu/`) que devolverá las opciones según el rol.
 * Forma esperada del item:
 *
 * ```ts
 * type NavGroup = { subheader: string; items: NavItem[] };
 * type NavItem = {
 *   title: string;
 *   path: string;
 *   icon?: ReactNode;
 *   disabled?: boolean;     // ítems "Próximamente"
 *   children?: NavItem[];
 *   roles?: string[];
 *   info?: ReactNode;       // chip/badge a la derecha
 *   caption?: string;       // texto pequeño debajo del título
 * };
 * ```
 *
 * Items implementados → path real. Items pendientes → `disabled: true`
 * con un path placeholder único (para que no compartan estado activo
 * con `/`).
 */
export const navData = [
  {
    subheader: 'General',
    items: [
      { title: 'Inicio', path: paths.dashboard.root, icon: ICONS.dashboard },
      { title: 'Mi perfil', path: paths.dashboard.profile, icon: ICONS.profile },
    ],
  },
  {
    subheader: 'Finanzas',
    items: [
      {
        title: 'Cuentas',
        path: '/cuentas',
        icon: ICONS.accounts,
        disabled: true,
        caption: 'Próximamente',
      },
      {
        title: 'Transacciones',
        path: '/transacciones',
        icon: ICONS.transactions,
        disabled: true,
        caption: 'Próximamente',
      },
      {
        title: 'Categorías',
        path: '/categorias',
        icon: ICONS.categories,
        disabled: true,
        caption: 'Próximamente',
      },
      {
        title: 'Presupuestos',
        path: '/presupuestos',
        icon: ICONS.budgets,
        disabled: true,
        caption: 'Próximamente',
      },
    ],
  },
  {
    subheader: 'Análisis',
    items: [
      {
        title: 'Reportes',
        path: '/reportes',
        icon: ICONS.reports,
        disabled: true,
        caption: 'Próximamente',
      },
      {
        title: 'Objetivos',
        path: '/objetivos',
        icon: ICONS.goals,
        disabled: true,
        caption: 'Próximamente',
      },
    ],
  },
];
