import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router';

import {
  Alert,
  Box,
  Button,
  Card,
  CircularProgress,
  FormControlLabel,
  MenuItem,
  Stack,
  Switch,
  TextField,
  Typography,
} from '@mui/material';

import { SeoIllustration } from '@/assets/illustrations';
import { CustomBreadcrumbs } from '@/components/custom-breadcrumbs';
import { Iconify } from '@/components/iconify';
import { DashboardContent } from '@/layouts/dashboard';
import { resolveIcon } from '@/icons/registry';
import { paths } from '@/routes/paths';
import { toast } from '@/components/snackbar';

import AccountCard from '@/features/cuentas/components/AccountCard';
import AccountsSummary from '@/features/cuentas/components/AccountsSummary';
import {
  ACCOUNT_TYPE,
  ACCOUNT_TYPE_LABEL,
} from '@/features/cuentas/constants';
import { useAccounts } from '@/features/cuentas/hooks/useAccounts';
import { useArchiveAccount } from '@/features/cuentas/hooks/useArchiveAccount';
import { useUpdateAccount } from '@/features/cuentas/hooks/useUpdateAccount';

const TYPE_FILTER_ALL = 'ALL';

/**
 * Página de listado de cuentas.
 *
 * Estructura:
 * 1. Breadcrumb + heading + CTA "Nueva cuenta"
 * 2. AccountsSummary: hero card con gradient, patrimonio neto por moneda y stats por tipo
 * 3. Filtros: tipo (dropdown) + toggle "Incluir archivadas"
 * 4. Grid responsivo de AccountCards (1col xs, 2col md, 3col lg)
 * 5. Empty state con ilustración cuando no hay cuentas
 *
 * @returns {JSX.Element} Página.
 */
export default function AccountsListPage() {
  const navigate = useNavigate();
  const [typeFilter, setTypeFilter] = useState(TYPE_FILTER_ALL);
  const [includeArchived, setIncludeArchived] = useState(false);

  const queryFilters = useMemo(() => {
    const filters = {};
    if (typeFilter !== TYPE_FILTER_ALL) filters.type = typeFilter;
    if (includeArchived) filters.include_archived = true;
    return filters;
  }, [typeFilter, includeArchived]);

  const { data: accounts, isLoading, error } = useAccounts(queryFilters);
  const archiveAccount = useArchiveAccount();
  const updateAccount = useUpdateAccount();

  const handleArchiveToggle = (account) => {
    if (account.is_archived) {
      updateAccount.mutate(
        { id: account.id, payload: { is_archived: false } },
        {
          onSuccess: () => toast.success('Cuenta desarchivada.'),
          onError: () => toast.error('No se pudo desarchivar la cuenta.'),
        },
      );
    } else {
      archiveAccount.mutate(account.id, {
        onSuccess: () => toast.success('Cuenta archivada.'),
        onError: () => toast.error('No se pudo archivar la cuenta.'),
      });
    }
  };

  const renderEmptyState = () => (
    <Card sx={{ py: 8, textAlign: 'center' }}>
      <Box
        sx={{
          mx: 'auto',
          mb: 3,
          width: 200,
          height: 'auto',
          color: 'text.disabled',
        }}
      >
        <SeoIllustration hideBackground />
      </Box>
      <Typography variant="h6">
        {typeFilter !== TYPE_FILTER_ALL
          ? `No hay cuentas de tipo "${ACCOUNT_TYPE_LABEL[typeFilter]}"`
          : 'Todavía no tenés cuentas'}
      </Typography>
      <Typography
        variant="body2"
        color="text.secondary"
        sx={{ mt: 1, mb: 3, maxWidth: 360, mx: 'auto' }}
      >
        Creá tu primera cuenta para empezar a registrar ingresos, gastos y
        transferencias.
      </Typography>
      <Button
        variant="contained"
        onClick={() => navigate('/cuentas/nueva')}
        startIcon={<Iconify icon={resolveIcon('plus')} />}
      >
        Crear la primera
      </Button>
    </Card>
  );

  const renderContent = () => {
    if (isLoading) {
      return (
        <Stack sx={{ alignItems: 'center', py: 8 }}>
          <CircularProgress />
        </Stack>
      );
    }
    if (error) {
      return (
        <Alert severity="error">
          No se pudieron cargar las cuentas. Intenta de nuevo en un momento.
        </Alert>
      );
    }
    if (!accounts?.length) {
      return renderEmptyState();
    }

    return (
      <Box
        sx={{
          display: 'grid',
          gap: 2.5,
          gridTemplateColumns: {
            xs: '1fr',
            md: 'repeat(2, 1fr)',
            lg: 'repeat(3, 1fr)',
          },
        }}
      >
        {accounts.map((account) => (
          <AccountCard
            key={account.id}
            account={account}
            onView={() => navigate(`/cuentas/${account.id}`)}
            onEdit={() => navigate(`/cuentas/${account.id}/editar`)}
            onArchiveToggle={() => handleArchiveToggle(account)}
          />
        ))}
      </Box>
    );
  };

  return (
    <DashboardContent>
      <CustomBreadcrumbs
        heading="Cuentas"
        links={[{ name: 'Inicio', href: paths.dashboard.root }, { name: 'Cuentas' }]}
        action={
          <Button
            variant="contained"
            onClick={() => navigate('/cuentas/nueva')}
            startIcon={<Iconify icon={resolveIcon('plus')} />}
          >
            Nueva cuenta
          </Button>
        }
        sx={{ mb: 3 }}
      />

      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Administra tus cuentas bancarias, tarjetas y efectivo.
      </Typography>

      <AccountsSummary accounts={accounts ?? []} />

      <Stack
        direction="row"
        sx={{
          mb: 3,
          gap: 2,
          alignItems: 'center',
          flexWrap: 'wrap',
        }}
      >
        <TextField
          select
          label="Tipo"
          value={typeFilter}
          onChange={(event) => setTypeFilter(event.target.value)}
          size="small"
          sx={{ minWidth: 220 }}
        >
          <MenuItem value={TYPE_FILTER_ALL}>Todos los tipos</MenuItem>
          {Object.values(ACCOUNT_TYPE).map((type) => (
            <MenuItem key={type} value={type}>
              {ACCOUNT_TYPE_LABEL[type]}
            </MenuItem>
          ))}
        </TextField>

        <FormControlLabel
          control={
            <Switch
              checked={includeArchived}
              onChange={(event) => setIncludeArchived(event.target.checked)}
            />
          }
          label="Incluir archivadas"
        />
      </Stack>

      {renderContent()}
    </DashboardContent>
  );
}
