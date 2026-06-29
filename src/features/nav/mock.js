import { paths } from '@/routes/paths';

/**
 * Datos mock del menú lateral.
 *
 * Se usa como **fallback** mientras el backend no expone `GET /menu/`.
 * Mismo shape que enviará la API: iconos son **strings** (resueltos
 * por `@/icons/registry`), no JSX.
 *
 * Cuando el endpoint esté listo, este archivo puede borrarse y
 * `useNavMenu` queda apuntando solo a la API real.
 */
export const navMenuMock = [
  {
    subheader: 'General',
    items: [
      { title: 'Inicio', path: paths.dashboard.root, icon: 'home' },
      { title: 'Mi perfil', path: paths.dashboard.profile, icon: 'user' },
    ],
  },
  {
    subheader: 'Finanzas',
    items: [
      {
        title: 'Cuentas',
        path: '/cuentas',
        icon: 'wallet',
      },
      {
        title: 'Transacciones',
        path: '/transacciones',
        icon: 'money-bag',
        disabled: true,
        caption: 'Próximamente',
      },
      {
        title: 'Categorías',
        path: '/categorias',
        icon: 'tag',
      },
      {
        title: 'Presupuestos',
        path: '/presupuestos',
        icon: 'chart',
      },
    ],
  },
  {
    subheader: 'Análisis',
    items: [
      {
        title: 'Reportes',
        path: '/reportes',
        icon: 'chart-square',
      },
      {
        title: 'Objetivos',
        path: '/objetivos',
        icon: 'target',
      },
    ],
  },
];
