import { CONFIG } from '@/global-config';

/**
 * Slides del carrusel `AppFeatured` en la home, con contenido propio
 * de la app de finanzas (textos en español + cover estáticos del kit
 * de Minimals en `public/assets/images/mock/cover/`).
 *
 * Cada item:
 *   - `overline`: chip arriba (reemplaza al "Featured App" hardcodeado).
 *   - `title`: h5 grande.
 *   - `description`: body2 debajo.
 *   - `coverUrl`: imagen de fondo.
 *
 * Si más adelante querés contenido dinámico (ej. ofertas del banco
 * partner, recordatorios de pagos), reemplazá esta constante con la
 * data del backend.
 */
export const FEATURED_SLIDES = [
  {
    id: 'finance-dashboard',
    overline: 'Tu dashboard',
    title: 'Resumen mensual al instante',
    description:
      'Ingresos, gastos y top categorías del mes en un solo vistazo.',
    coverUrl: `${CONFIG.assetsDir}/assets/images/mock/cover/cover-1.webp`,
  },
  {
    id: 'finance-accounts',
    overline: 'Cuentas',
    title: 'Patrimonio y tarjetas al día',
    description:
      'Bancarias, efectivo y crédito disponible sin mezclar deuda con dinero propio.',
    coverUrl: `${CONFIG.assetsDir}/assets/images/mock/cover/cover-7.webp`,
  },
  {
    id: 'finance-transactions',
    overline: 'Transacciones',
    title: 'Categorizá con etiquetas',
    description:
      'Filtrá por mes, categoría o tag. Encontrá lo que necesites.',
    coverUrl: `${CONFIG.assetsDir}/assets/images/mock/cover/cover-12.webp`,
  },
];
