import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router';

import {
  Alert,
  Box,
  Button,
  Card,
  CircularProgress,
  Stack,
  Tab,
  Tabs,
} from '@mui/material';

import { CustomBreadcrumbs } from '@/components/custom-breadcrumbs';
import { Iconify } from '@/components/iconify';
import { Label } from '@/components/label';
import { DashboardContent } from '@/layouts/dashboard';
import { paths } from '@/routes/paths';
import { resolveIcon } from '@/icons/registry';

import {
  TRANSACTION_KIND,
  TRANSACTION_KIND_COLOR,
  TRANSACTION_KIND_LABEL,
} from '@/features/transacciones/constants';
import { useTransactions } from '@/features/transacciones/hooks/useTransactions';
import TransactionsFilters from '@/features/transacciones/components/TransactionsFilters';
import TransactionsSummary from '@/features/transacciones/components/TransactionsSummary';
import TransactionsTable from '@/features/transacciones/components/TransactionsTable';

const KIND_TAB_ALL = 'ALL';

/**
 * Página de listado de transacciones. Estructura inspirada en la lista
 * de Invoices de Minimals:
 *
 * 1. Breadcrumb + heading + CTA "Nueva transacción"
 * 2. KPI cards (ingresos, gastos, transferencias, neto) del subset filtrado
 * 3. Tabs por kind (Todas / Ingresos / Gastos / Transferencias) con contador
 * 4. Barra de filtros (cuenta, categoría, fechas, búsqueda)
 * 5. Tabla con paginación cliente-side y menú de acciones por fila
 *
 * @returns {JSX.Element} Página.
 */
export default function TransactionsListPage() {
  const navigate = useNavigate();
  const [kindTab, setKindTab] = useState(KIND_TAB_ALL);
  const [filters, setFilters] = useState({});

  // Filtros que viajan al backend (incluye kind si está seteado en tab)
  const queryFilters = useMemo(() => {
    const base = { ...filters };
    if (kindTab !== KIND_TAB_ALL) base.kind = kindTab;
    return base;
  }, [filters, kindTab]);

  const { data: transactions, isLoading, error } = useTransactions(queryFilters);

  // Contador por kind para los tabs (separado del filtro activo)
  const { data: allTransactions } = useTransactions(filters);
  const counts = useMemo(() => {
    const acc = { ALL: 0, INCOME: 0, EXPENSE: 0, TRANSFER: 0 };
    (allTransactions ?? []).forEach((tx) => {
      acc.ALL += 1;
      acc[tx.kind] += 1;
    });
    return acc;
  }, [allTransactions]);

  const handleFilterChange = (partial) => {
    setFilters((prev) => {
      const next = { ...prev, ...partial };
      // Limpiar keys con undefined
      Object.keys(next).forEach((key) => {
        if (next[key] === undefined || next[key] === '') delete next[key];
      });
      return next;
    });
  };

  const handleClearFilters = () => setFilters({});

  const renderContent = () => {
    if (isLoading) {
      return (
        <Stack sx={{ alignItems: 'center', py: 6 }}>
          <CircularProgress />
        </Stack>
      );
    }
    if (error) {
      // El alert sí queda con padding lateral — la tabla no, para
      // pegarse a los bordes del card (estilo Minimals).
      return (
        <Box sx={{ p: 2.5, pt: 0 }}>
          <Alert severity="error">
            No se pudieron cargar las transacciones. Intenta de nuevo en un momento.
          </Alert>
        </Box>
      );
    }
    return <TransactionsTable transactions={transactions ?? []} />;
  };

  return (
    <DashboardContent>
      <CustomBreadcrumbs
        heading="Transacciones"
        links={[
          { name: 'Inicio', href: paths.dashboard.root },
          { name: 'Transacciones' },
        ]}
        action={
          <Button
            variant="contained"
            onClick={() => navigate('/transacciones/nueva')}
            startIcon={<Iconify icon={resolveIcon('plus')} />}
          >
            Nueva transacción
          </Button>
        }
        sx={{ mb: 3 }}
      />

      <TransactionsSummary transactions={allTransactions ?? []} />

      <Card>
        <Tabs
          value={kindTab}
          onChange={(_event, value) => setKindTab(value)}
          sx={{ px: 2, borderBottom: 1, borderColor: 'divider' }}
        >
          <Tab
            value={KIND_TAB_ALL}
            label={
              <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                <span>Todas</span>
                <Label variant="soft">{counts.ALL}</Label>
              </Stack>
            }
          />
          {Object.values(TRANSACTION_KIND).map((kind) => (
            <Tab
              key={kind}
              value={kind}
              label={
                <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                  <span>{TRANSACTION_KIND_LABEL[kind]}s</span>
                  <Label variant="soft" color={TRANSACTION_KIND_COLOR[kind]}>
                    {counts[kind]}
                  </Label>
                </Stack>
              }
            />
          ))}
        </Tabs>

        {/* Bloque de filtros con padding propio. La tabla queda fuera
            de este Box para pegarse a los bordes del Card (look Minimals). */}
        <Box sx={{ p: 2.5 }}>
          <TransactionsFilters
            filters={filters}
            onChange={handleFilterChange}
            onClear={handleClearFilters}
          />
        </Box>

        {renderContent()}
      </Card>
    </DashboardContent>
  );
}
