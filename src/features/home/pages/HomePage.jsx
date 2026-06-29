import { OverviewFinanceView } from '@/features/home/components/OverviewFinanceView';

/**
 * Página de inicio del dashboard.
 *
 * Renderiza `OverviewFinanceView`: widgets con data real del usuario
 * (patrimonio neto, ingresos/gastos del mes, top categorías, cash flow,
 * últimas transacciones) calculados a partir de los endpoints
 * `/accounts/` y `/transactions/`.
 *
 * Mantiene la estructura visual del `OverviewAppView` de Minimals
 * (Welcome card a la izquierda, KPIs con sparklines, donut + area chart)
 * pero reemplaza todos los datos demo con los reales del backend.
 *
 * @returns {JSX.Element} Vista de inicio.
 */
export default function HomePage() {
  return <OverviewFinanceView />;
}
