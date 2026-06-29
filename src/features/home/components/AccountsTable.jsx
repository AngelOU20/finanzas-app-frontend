import { useNavigate } from 'react-router';

import {
  Box,
  Button,
  Card,
  CardHeader,
  Stack,
  Typography,
} from '@mui/material';

import { Iconify } from '@/components/iconify';
import { Label } from '@/components/label';
import { Scrollbar } from '@/components/scrollbar';
import { resolveIcon } from '@/icons/registry';

import {
  ACCOUNT_TYPE_LABEL,
} from '@/features/cuentas/constants';
import {
  formatBalance,
  getAccountBalanceLabel,
  getAvailableCredit,
  isCreditAccount,
} from '@/features/cuentas/utils';

/**
 * Tabla compacta con las cuentas del usuario para el home.
 *
 * Inspirada en `AppTopInstalledCountries` de Minimals: layout flex por
 * fila (no tabla HTML) con icono + nombre + tipo (Label) + saldo
 * alineado a la derecha. Cada fila es clickeable y navega al detalle.
 *
 * @param {object} props - Props del componente.
 * @param {string} [props.title] - Título de la card.
 * @param {string} [props.subheader] - Subtítulo.
 * @param {Array} props.accounts - Lista de cuentas activas a mostrar.
 * @returns {JSX.Element} Card.
 */
export default function AccountsTable({
  title = 'Mis cuentas',
  subheader,
  accounts,
}) {
  const navigate = useNavigate();

  return (
    <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <CardHeader
        title={title}
        subheader={subheader}
        action={
          <Button
            size="small"
            color="inherit"
            onClick={() => navigate('/cuentas')}
            endIcon={<Iconify icon="eva:arrow-ios-forward-fill" />}
          >
            Ver todas
          </Button>
        }
      />

      {accounts.length === 0 ? (
        <Stack sx={{ alignItems: 'center', py: 5, px: 3, gap: 1.5, flex: 1 }}>
          <Typography variant="body2" color="text.secondary">
            Todavía no tenés cuentas activas.
          </Typography>
          <Button
            variant="outlined"
            size="small"
            onClick={() => navigate('/cuentas/nueva')}
            startIcon={<Iconify icon={resolveIcon('plus')} />}
          >
            Crear cuenta
          </Button>
        </Stack>
      ) : (
        <Scrollbar sx={{ minHeight: 254, flex: 1 }}>
          <Stack
            divider={
              <Box sx={{ borderTop: '1px dashed', borderColor: 'divider' }} />
            }
            sx={{ px: 3, pb: 3 }}
          >
            {accounts.map((account) => {
              const color = account.color || '#637381';
              const isCredit = isCreditAccount(account);
              const availableCredit = getAvailableCredit(account);
              return (
                <Stack
                  key={account.id}
                  direction="row"
                  onClick={() => navigate(`/cuentas/${account.id}`)}
                  sx={{
                    alignItems: 'center',
                    gap: 2,
                    py: 2,
                    cursor: 'pointer',
                    borderRadius: 1,
                    mx: -1,
                    px: 1,
                    transition: (theme) =>
                      theme.transitions.create('background-color', {
                        duration: theme.transitions.duration.shorter,
                      }),
                    '&:hover': { bgcolor: 'action.hover' },
                  }}
                >
                  <Box
                    sx={{
                      width: 40,
                      height: 40,
                      borderRadius: 1.25,
                      display: 'grid',
                      placeItems: 'center',
                      color,
                      bgcolor: `${color}1F`,
                      flexShrink: 0,
                    }}
                  >
                    <Iconify
                      icon={resolveIcon(account.icon || 'wallet')}
                      width={22}
                    />
                  </Box>

                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography variant="subtitle2" noWrap>
                      {account.name}
                    </Typography>
                  </Box>

                  <Box sx={{ flexShrink: 0 }}>
                    <Label variant="soft" color="default">
                      {ACCOUNT_TYPE_LABEL[account.type] ?? account.type}
                    </Label>
                  </Box>

                  <Stack sx={{ flexShrink: 0, minWidth: 112, textAlign: 'right' }}>
                    <Typography variant="caption" color="text.secondary">
                      {getAccountBalanceLabel(account)}
                    </Typography>
                    <Typography variant="subtitle2">
                      {formatBalance(account.current_balance, account.currency)}
                    </Typography>
                    {isCredit && (
                      <Typography variant="caption" color="text.secondary">
                        Disp.{' '}
                        {availableCredit === null
                          ? '—'
                          : formatBalance(availableCredit, account.currency)}
                      </Typography>
                    )}
                  </Stack>
                </Stack>
              );
            })}
          </Stack>
        </Scrollbar>
      )}
    </Card>
  );
}
