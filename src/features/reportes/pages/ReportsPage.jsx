import { useMemo, useState } from 'react';

import {
  Alert,
  Box,
  CircularProgress,
  Grid,
  Stack,
  Typography,
} from '@mui/material';

import { CustomBreadcrumbs } from '@/components/custom-breadcrumbs';
import { DashboardContent } from '@/layouts/dashboard';
import { paths } from '@/routes/paths';

import BalanceEvolutionHero from '@/features/reportes/components/BalanceEvolutionHero';
import CashflowComparisonChart from '@/features/reportes/components/CashflowComparisonChart';
import ReportsKPIs from '@/features/reportes/components/ReportsKPIs';
import ReportsRangeSelector from '@/features/reportes/components/ReportsRangeSelector';
import SavingsRateCard from '@/features/reportes/components/SavingsRateCard';
import TopCategoriesDonut from '@/features/reportes/components/TopCategoriesDonut';
import {
  DEFAULT_RANGE_PRESET,
  RANGE_PRESET,
  RANGE_PRESET_LABEL,
} from '@/features/reportes/constants';
import { useReportsData } from '@/features/reportes/hooks/useReportsData';
import { getRangeFromPreset } from '@/features/reportes/utils';

/**
 * Vista de Reportes / Análisis.
 *
 * Layout (siguiendo `Banking` de Minimals como referencia):
 *   1. Header + selector de rango
 *   2. Hero card con patrimonio neto y evolución mensual
 *   3. Fila de 3 KPIs (Ingresos · Gastos · Neto)
 *   4. Card de Tasa de ahorro
 *   5. Cashflow chart (barras agrupadas Ingresos vs Gastos por mes)
 *   6. Top categorías de gasto · Top categorías de ingreso (donuts)
 *
 * @returns {JSX.Element} Página.
 */
export default function ReportsPage() {
  const [preset, setPreset] = useState(DEFAULT_RANGE_PRESET);
  const [customFrom, setCustomFrom] = useState('');
  const [customTo, setCustomTo] = useState('');

  // Rango activo derivado del preset + custom. Si CUSTOM y faltan
  // fechas, dejamos `range` en null para que el hook no fetchee nada
  // inútil.
  const range = useMemo(() => {
    if (preset === RANGE_PRESET.CUSTOM) {
      if (customFrom && customTo) return { from: customFrom, to: customTo };
      return null;
    }
    return getRangeFromPreset(preset);
  }, [preset, customFrom, customTo]);

  const data = useReportsData(range);

  const handlePresetChange = (newPreset) => {
    setPreset(newPreset);
    if (newPreset !== RANGE_PRESET.CUSTOM) {
      setCustomFrom('');
      setCustomTo('');
    }
  };

  const renderContent = () => {
    if (preset === RANGE_PRESET.CUSTOM && !range) {
      return (
        <Alert severity="info">
          Elegí una fecha desde y una fecha hasta para ver el reporte.
        </Alert>
      );
    }

    if (data.isLoading) {
      return (
        <Stack sx={{ alignItems: 'center', py: 8 }}>
          <CircularProgress />
        </Stack>
      );
    }

    if (data.error) {
      return (
        <Alert severity="error">
          No se pudo cargar el reporte. Intenta de nuevo en un momento.
        </Alert>
      );
    }

    return (
      <Grid container spacing={3}>
        {/* Hero: patrimonio neto + evolución */}
        <Grid size={{ xs: 12 }}>
          <BalanceEvolutionHero
            totalBalance={data.totalBalanceNow}
            currency={data.currency}
            balanceChange={data.balanceChange}
            evolution={data.balanceEvolution}
          />
        </Grid>

        {/* KPIs */}
        <Grid size={{ xs: 12 }}>
          <ReportsKPIs
            income={data.income}
            expense={data.expense}
            net={data.net}
            incomeChange={data.incomeChange}
            expenseChange={data.expenseChange}
            netChange={data.netChange}
            currency={data.currency}
          />
        </Grid>

        {/* Tasa de ahorro */}
        <Grid size={{ xs: 12 }}>
          <SavingsRateCard savingsRate={data.savingsRate} />
        </Grid>

        {/* Cashflow comparativo */}
        <Grid size={{ xs: 12 }}>
          <CashflowComparisonChart
            cashflow={data.cashflow}
            currency={data.currency}
          />
        </Grid>

        {/* Top categorías */}
        <Grid size={{ xs: 12, md: 6 }}>
          <TopCategoriesDonut
            title="Top categorías de gasto"
            subheader="Distribución del gasto en el período"
            categories={data.topExpenseCategories}
            currency={data.currency}
          />
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <TopCategoriesDonut
            title="Top categorías de ingreso"
            subheader="Distribución del ingreso en el período"
            categories={data.topIncomeCategories}
            currency={data.currency}
          />
        </Grid>
      </Grid>
    );
  };

  return (
    <DashboardContent maxWidth="xl">
      <CustomBreadcrumbs
        heading="Reportes"
        links={[{ name: 'Inicio', href: paths.dashboard.root }, { name: 'Reportes' }]}
        sx={{ mb: 3 }}
      />

      <Stack
        direction={{ xs: 'column', md: 'row' }}
        sx={{
          mb: 3,
          gap: 2,
          alignItems: { md: 'center' },
          justifyContent: 'space-between',
          flexWrap: 'wrap',
        }}
      >
        <Box>
          <Typography variant="body2" color="text.secondary">
            Analizá la evolución de tus finanzas en el rango que elijas.
            {' '}
            {preset !== RANGE_PRESET.CUSTOM && (
              <Box component="span" sx={{ color: 'text.primary', fontWeight: 600 }}>
                ({RANGE_PRESET_LABEL[preset]})
              </Box>
            )}
          </Typography>
        </Box>
        <ReportsRangeSelector
          preset={preset}
          onPresetChange={handlePresetChange}
          customFrom={customFrom}
          customTo={customTo}
          onCustomChange={({ from, to }) => {
            setCustomFrom(from ?? '');
            setCustomTo(to ?? '');
          }}
        />
      </Stack>

      {renderContent()}
    </DashboardContent>
  );
}
