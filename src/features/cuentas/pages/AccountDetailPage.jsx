import { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router';

import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  IconButton,
  MenuItem,
  MenuList,
  Stack,
  Tooltip,
  Typography,
} from '@mui/material';
import { usePopover } from 'minimal-shared/hooks';

import { CustomPopover } from '@/components/custom-popover';
import { CustomBreadcrumbs } from '@/components/custom-breadcrumbs';
import { Iconify } from '@/components/iconify';
import { Label } from '@/components/label';
import { DashboardContent } from '@/layouts/dashboard';
import { paths } from '@/routes/paths';
import { resolveIcon } from '@/icons/registry';
import { toast } from '@/components/snackbar';

import ConfirmDeleteDialog from '@/features/categorias/components/ConfirmDeleteDialog';
import { ACCOUNT_TYPE_LABEL } from '@/features/cuentas/constants';
import { useAccount } from '@/features/cuentas/hooks/useAccount';
import { useArchiveAccount } from '@/features/cuentas/hooks/useArchiveAccount';
import { useUpdateAccount } from '@/features/cuentas/hooks/useUpdateAccount';
import {
  formatBalance,
  getAccountBalanceLabel,
  getAccountInitialBalanceLabel,
  getAvailableCredit,
  isCreditAccount,
} from '@/features/cuentas/utils';
import {
  TRANSACTION_KIND,
  TRANSACTION_KIND_COLOR,
  TRANSACTION_KIND_LABEL,
} from '@/features/transacciones/constants';
import { useTransactions } from '@/features/transacciones/hooks/useTransactions';
import {
  formatAmount,
  getKindAmountColor,
} from '@/features/transacciones/utils';

const RECENT_LIMIT = 15;

const formatDateLong = (isoDate) => {
  if (!isoDate) return '';
  const d = new Date(`${isoDate}T00:00:00`);
  return d.toLocaleDateString('es-AR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

/**
 * Card pequeño con una métrica del mes actual.
 *
 * @param {object} props - Props del componente.
 * @param {string} props.label - Etiqueta.
 * @param {string} props.value - Valor formateado.
 * @param {string} props.iconKey - Icono.
 * @param {string} props.color - Color del icono.
 * @returns {JSX.Element} Card.
 */
function StatCard({ label, value, iconKey, color }) {
  return (
    <Card sx={{ p: 2.5, flex: '1 1 200px', minWidth: 200 }}>
      <Stack direction="row" sx={{ alignItems: 'center', gap: 2 }}>
        <Box
          sx={{
            width: 48,
            height: 48,
            borderRadius: '50%',
            display: 'grid',
            placeItems: 'center',
            color,
            bgcolor: `${color}1F`,
          }}
        >
          <Iconify icon={resolveIcon(iconKey)} width={24} />
        </Box>
        <Stack sx={{ minWidth: 0 }}>
          <Typography variant="overline" color="text.secondary">
            {label}
          </Typography>
          <Typography variant="h6" noWrap>
            {value}
          </Typography>
        </Stack>
      </Stack>
    </Card>
  );
}

/**
 * Página de detalle de una cuenta.
 *
 * Layout:
 * 1. Hero card con gradient + nombre + saldo grande + acciones
 * 2. 3 stat cards: Ingresos del mes / Gastos del mes / Cantidad de movimientos
 * 3. Lista de las últimas 15 transacciones de esta cuenta (con badge si fue origen vs destino)
 * 4. Estado vacío si la cuenta no tiene movimientos
 *
 * @returns {JSX.Element} Página.
 */
export default function AccountDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const menu = usePopover();

  const { data: account, isLoading, error } = useAccount(id);
  // Stats e historial: traemos también las ocultas para que los KPIs
  // del mes calcen con el `current_balance` del backend. La lista
  // visible filtra/marca las ocultas más abajo.
  const { data: transactions, isLoading: isLoadingTx } = useTransactions({
    account: id,
    include_hidden: true,
  });
  const archiveAccount = useArchiveAccount();
  const updateAccount = useUpdateAccount();
  const [confirmArchive, setConfirmArchive] = useState(false);

  // Stats del mes actual filtrando por esta cuenta
  const stats = useMemo(() => {
    if (!transactions) return { income: 0, expense: 0, count: 0 };

    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth();
    const accountId = Number(id);

    let income = 0;
    let expense = 0;
    let count = 0;

    transactions.forEach((tx) => {
      const txDate = new Date(`${tx.date}T00:00:00`);
      if (
        txDate.getFullYear() !== currentYear ||
        txDate.getMonth() !== currentMonth
      ) {
        return;
      }
      count += 1;
      const amount = Number.parseFloat(tx.amount) || 0;

      // INCOME en esta cuenta o TRANSFER hacia esta cuenta → suma
      if (
        tx.kind === TRANSACTION_KIND.INCOME ||
        (tx.kind === TRANSACTION_KIND.TRANSFER && tx.to_account?.id === accountId)
      ) {
        income += amount;
      }
      // EXPENSE o TRANSFER desde esta cuenta → resta
      else if (
        tx.kind === TRANSACTION_KIND.EXPENSE ||
        (tx.kind === TRANSACTION_KIND.TRANSFER && tx.account?.id === accountId)
      ) {
        expense += amount;
      }
    });

    return { income, expense, count };
  }, [transactions, id]);

  const recentTransactions = useMemo(
    () => (transactions ?? []).slice(0, RECENT_LIMIT),
    [transactions],
  );

  const handleArchive = () => {
    archiveAccount.mutate(Number(id), {
      onSuccess: () => {
        toast.success('Cuenta archivada.');
        navigate('/cuentas');
      },
      onError: () => toast.error('No se pudo archivar la cuenta.'),
      onSettled: () => setConfirmArchive(false),
    });
  };

  const handleUnarchive = () => {
    updateAccount.mutate(
      { id: Number(id), payload: { is_archived: false } },
      {
        onSuccess: () => toast.success('Cuenta desarchivada.'),
        onError: () => toast.error('No se pudo desarchivar la cuenta.'),
      },
    );
  };

  if (isLoading) {
    return (
      <DashboardContent>
        <Stack sx={{ alignItems: 'center', py: 8 }}>
          <CircularProgress />
        </Stack>
      </DashboardContent>
    );
  }

  if (error || !account) {
    return (
      <DashboardContent>
        <Alert severity="error">
          No se pudo cargar esta cuenta o no existe.
        </Alert>
      </DashboardContent>
    );
  }

  const color = account.color || '#637381';
  const isCredit = isCreditAccount(account);
  const availableCredit = getAvailableCredit(account);

  return (
    <DashboardContent>
      <CustomBreadcrumbs
        heading={account.name}
        links={[
          { name: 'Inicio', href: paths.dashboard.root },
          { name: 'Cuentas', href: '/cuentas' },
          { name: account.name },
        ]}
        action={
          <Stack direction="row" sx={{ gap: 1.5 }}>
            <Button
              variant="outlined"
              color="inherit"
              onClick={() => navigate(`/cuentas/${id}/editar`)}
              startIcon={<Iconify icon={resolveIcon('edit')} />}
            >
              Editar
            </Button>
            <Tooltip title="Más acciones">
              <IconButton onClick={menu.onOpen}>
                <Iconify icon="eva:more-vertical-fill" />
              </IconButton>
            </Tooltip>
          </Stack>
        }
        sx={{ mb: 3 }}
      />

      <CustomPopover open={menu.open} anchorEl={menu.anchorEl} onClose={menu.onClose}>
        <MenuList>
          {account.is_archived ? (
            <MenuItem
              onClick={() => {
                menu.onClose();
                handleUnarchive();
              }}
              sx={{ color: 'success.main' }}
            >
              <Iconify icon={resolveIcon('unarchive')} />
              Desarchivar
            </MenuItem>
          ) : (
            <MenuItem
              onClick={() => {
                menu.onClose();
                setConfirmArchive(true);
              }}
              sx={{ color: 'warning.main' }}
            >
              <Iconify icon={resolveIcon('archive')} />
              Archivar
            </MenuItem>
          )}
        </MenuList>
      </CustomPopover>

      {/* Hero */}
      <Card
        sx={(theme) => ({
          p: { xs: 3, md: 4 },
          mb: 3,
          color: 'common.white',
          background: `linear-gradient(135deg, ${theme.palette.primary.darker} 0%, ${color} 100%)`,
          position: 'relative',
          overflow: 'hidden',
          '&::before': {
            content: '""',
            position: 'absolute',
            top: -80,
            right: -80,
            width: 240,
            height: 240,
            borderRadius: '50%',
            bgcolor: 'rgba(255,255,255,0.08)',
          },
        })}
      >
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          sx={{
            gap: 3,
            alignItems: { md: 'center' },
            justifyContent: 'space-between',
            position: 'relative',
          }}
        >
          <Stack direction="row" sx={{ alignItems: 'center', gap: 2.5 }}>
            <Box
              sx={{
                width: 72,
                height: 72,
                borderRadius: 2,
                bgcolor: 'rgba(255,255,255,0.2)',
                display: 'grid',
                placeItems: 'center',
                flexShrink: 0,
              }}
            >
              <Iconify icon={resolveIcon(account.icon || 'wallet')} width={40} />
            </Box>
            <Stack sx={{ minWidth: 0 }}>
              <Typography variant="overline" sx={{ color: 'rgba(255,255,255,0.72)' }}>
                {getAccountBalanceLabel(account)}
              </Typography>
              <Typography variant="h3" sx={{ lineHeight: 1.1 }}>
                {formatBalance(account.current_balance, account.currency)}
              </Typography>
              <Stack direction="row" sx={{ mt: 1, gap: 1, flexWrap: 'wrap' }}>
                <Label variant="filled" sx={{ bgcolor: 'rgba(255,255,255,0.18)', color: 'common.white' }}>
                  {ACCOUNT_TYPE_LABEL[account.type]}
                </Label>
                <Label variant="filled" sx={{ bgcolor: 'rgba(255,255,255,0.18)', color: 'common.white' }}>
                  {account.currency}
                </Label>
                {account.is_archived && (
                  <Label variant="filled" color="warning">
                    Archivada
                  </Label>
                )}
              </Stack>
            </Stack>
          </Stack>

          <Stack spacing={1} sx={{ minWidth: 200 }}>
            {isCredit && (
              <Stack>
                <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.72)' }}>
                  Crédito disponible
                </Typography>
                <Typography variant="subtitle1">
                  {availableCredit === null
                    ? '—'
                    : formatBalance(availableCredit, account.currency)}
                </Typography>
              </Stack>
            )}
            {isCredit && (
              <Stack>
                <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.72)' }}>
                  Línea de crédito
                </Typography>
                <Typography variant="subtitle1">
                  {formatBalance(account.credit_limit, account.currency)}
                </Typography>
              </Stack>
            )}
            <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.72)' }}>
              {getAccountInitialBalanceLabel(account)}
            </Typography>
            <Typography variant="subtitle1">
              {formatBalance(account.initial_balance, account.currency)}
            </Typography>
            {isCredit && (
              <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.72)' }}>
                Cierra día {account.statement_day || '—'} · pago día{' '}
                {account.payment_due_day || '—'}
              </Typography>
            )}
          </Stack>
        </Stack>
      </Card>

      {/* Stats del mes */}
      <Stack
        direction="row"
        sx={{ gap: 2, flexWrap: 'wrap', mb: 3 }}
      >
        <StatCard
          label={isCredit ? 'Pagos del mes' : 'Ingresos del mes'}
          value={formatBalance(stats.income, account.currency)}
          iconKey="arrow-up"
          color="#00A76F"
        />
        <StatCard
          label={isCredit ? 'Consumos del mes' : 'Gastos del mes'}
          value={formatBalance(stats.expense, account.currency)}
          iconKey="arrow-down"
          color="#FF5630"
        />
        <StatCard
          label="Movimientos del mes"
          value={String(stats.count)}
          iconKey="chart"
          color="#00B8D9"
        />
      </Stack>

      {/* Transacciones */}
      <Card>
        <CardContent>
          <Stack
            direction="row"
            sx={{ alignItems: 'center', justifyContent: 'space-between', mb: 2 }}
          >
            <Stack>
              <Typography variant="h6">Movimientos</Typography>
              <Typography variant="body2" color="text.secondary">
                Últimos {RECENT_LIMIT} movimientos de esta cuenta
              </Typography>
            </Stack>
            <Button
              size="small"
              color="inherit"
              onClick={() => navigate(`/transacciones?account=${id}`)}
              endIcon={<Iconify icon="eva:arrow-ios-forward-fill" />}
            >
              Ver todos
            </Button>
          </Stack>

          {isLoadingTx ? (
            <Stack sx={{ alignItems: 'center', py: 4 }}>
              <CircularProgress />
            </Stack>
          ) : recentTransactions.length === 0 ? (
            <Stack sx={{ alignItems: 'center', py: 6, gap: 1 }}>
              <Typography variant="body2" color="text.secondary">
                Esta cuenta todavía no tiene movimientos.
              </Typography>
              <Button
                variant="text"
                onClick={() => navigate('/transacciones/nueva')}
                startIcon={<Iconify icon={resolveIcon('plus')} />}
              >
                Crear el primero
              </Button>
            </Stack>
          ) : (
            <Stack
              divider={
                <Box sx={{ borderTop: '1px dashed', borderColor: 'divider' }} />
              }
            >
              {recentTransactions.map((tx) => {
                const accountId = Number(id);
                const isOutgoing =
                  tx.kind === TRANSACTION_KIND.EXPENSE ||
                  (tx.kind === TRANSACTION_KIND.TRANSFER &&
                    tx.account?.id === accountId);
                const displayKind = isOutgoing
                  ? TRANSACTION_KIND.EXPENSE
                  : TRANSACTION_KIND.INCOME;
                const sign = isCredit ? (isOutgoing ? '+' : '-') : isOutgoing ? '-' : '+';
                const amountColor = getKindAmountColor(displayKind);
                const isTransfer = tx.kind === TRANSACTION_KIND.TRANSFER;
                const isHidden = Boolean(tx.is_hidden);

                return (
                  <Stack
                    key={tx.id}
                    direction="row"
                    sx={{
                      alignItems: 'center',
                      gap: 2,
                      py: 1.75,
                      cursor: 'pointer',
                      opacity: isHidden ? 0.6 : 1,
                      '&:hover': { bgcolor: 'action.hover' },
                    }}
                    onClick={() => navigate(`/transacciones/${tx.id}/editar`)}
                  >
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Stack direction="row" sx={{ alignItems: 'center', gap: 0.75 }}>
                        {isHidden && (
                          <Tooltip title="Oculta del listado principal">
                            <Box
                              component="span"
                              sx={{
                                display: 'inline-flex',
                                color: 'text.disabled',
                                flexShrink: 0,
                              }}
                            >
                              <Iconify icon="eva:eye-off-outline" width={16} />
                            </Box>
                          </Tooltip>
                        )}
                        <Typography variant="subtitle2" noWrap>
                          {tx.description ||
                            tx.category?.name ||
                            (isTransfer ? 'Transferencia interna' : '—')}
                        </Typography>
                      </Stack>
                      <Stack direction="row" sx={{ alignItems: 'center', gap: 1, mt: 0.25 }}>
                        <Typography variant="caption" color="text.secondary">
                          {formatDateLong(tx.date)}
                        </Typography>
                        <Label variant="soft" color={TRANSACTION_KIND_COLOR[tx.kind]}>
                          {TRANSACTION_KIND_LABEL[tx.kind]}
                          {isTransfer && (isOutgoing ? ' enviada' : ' recibida')}
                        </Label>
                      </Stack>
                    </Box>
                    <Typography variant="subtitle2" sx={{ color: amountColor, flexShrink: 0 }}>
                      {sign}
                      {formatAmount(tx.amount, account.currency)}
                    </Typography>
                  </Stack>
                );
              })}
            </Stack>
          )}
        </CardContent>
      </Card>

      <ConfirmDeleteDialog
        open={confirmArchive}
        title="Archivar cuenta"
        description={`¿Querés archivar "${account.name}"? Vas a poder desarchivarla después. Las transacciones quedan guardadas.`}
        loading={archiveAccount.isPending}
        onConfirm={handleArchive}
        onClose={() => setConfirmArchive(false)}
      />
    </DashboardContent>
  );
}
