import { useMemo } from 'react';

import { Box, Stack, Typography } from '@mui/material';

import { Iconify } from '@/components/iconify';
import { resolveIcon } from '@/icons/registry';

import {
  formatBalance,
  getAccountBalanceLabel,
  isCreditAccount,
  parseMoney,
} from '@/features/cuentas/utils';
import { computeProjectedBalance } from '@/features/transacciones/utils';

/**
 * Mini card que muestra el saldo actual y proyectado de una cuenta
 * tras aplicar la transacción que está en el form.
 *
 * Se renderiza debajo del select de cuenta. Si no hay cuenta o el
 * monto es 0, no muestra nada.
 *
 * @param {object} props - Props del componente.
 * @param {object} props.account - Cuenta del backend (con balances).
 * @param {string} props.amount - Monto del form (string del input).
 * @param {string} props.kind - `TRANSACTION_KIND`.
 * @param {'source' | 'destination'} props.role - Origen o destino.
 * @returns {JSX.Element|null} Card de preview.
 */
export default function AccountBalancePreview({ account, amount, kind, role = 'source' }) {
  const balances = useMemo(
    () => computeProjectedBalance(account, amount, kind, role),
    [account, amount, kind, role],
  );

  if (!account) return null;

  const hasMovement = balances.delta !== 0;
  const isCredit = isCreditAccount(account);
  const availableAfter = isCredit
    ? parseMoney(account.credit_limit) - balances.next
    : null;
  const isOverLimit = isCredit && availableAfter < 0;
  const isNegativeAfter = !isCredit && balances.next < 0;
  const isIncrease = balances.delta > 0;
  const deltaColor = isCredit
    ? isIncrease
      ? 'error.main'
      : 'success.main'
    : isIncrease
      ? 'success.main'
      : 'error.main';
  const color = account.color || '#637381';

  return (
    <Box
      sx={{
        mt: 1,
        p: 1.5,
        borderRadius: 1,
        bgcolor: 'background.neutral',
        border: '1px solid',
        borderColor: isNegativeAfter || isOverLimit ? 'error.main' : 'transparent',
      }}
    >
      <Stack direction="row" sx={{ alignItems: 'center', gap: 1.5 }}>
        <Box
          sx={{
            width: 32,
            height: 32,
            borderRadius: 1,
            display: 'grid',
            placeItems: 'center',
            color,
            bgcolor: `${color}1F`,
            flexShrink: 0,
          }}
        >
          <Iconify icon={resolveIcon(account.icon || 'wallet')} width={18} />
        </Box>

        <Stack sx={{ flex: 1, minWidth: 0 }}>
          <Stack
            direction="row"
            sx={{ alignItems: 'center', gap: 1, flexWrap: 'wrap' }}
          >
            <Typography variant="caption" color="text.secondary">
              {getAccountBalanceLabel(account)}:
            </Typography>
            <Typography variant="caption" sx={{ fontWeight: 600 }}>
              {formatBalance(balances.current, account.currency)}
            </Typography>
          </Stack>

          {hasMovement && (
            <Stack
              direction="row"
              sx={{ alignItems: 'center', gap: 1, flexWrap: 'wrap' }}
            >
              <Typography variant="caption" color="text.secondary">
                Después:
              </Typography>
              <Typography
                variant="caption"
                sx={{
                  fontWeight: 600,
                  color: isNegativeAfter || isOverLimit
                    ? 'error.main'
                    : isIncrease && !isCredit
                      ? 'success.main'
                      : 'text.primary',
                }}
              >
                {formatBalance(balances.next, account.currency)}
              </Typography>
              <Typography
                variant="caption"
                sx={{
                  color: deltaColor,
                  fontWeight: 600,
                }}
              >
                ({isIncrease ? '+' : ''}
                {formatBalance(balances.delta, account.currency)})
              </Typography>
            </Stack>
          )}

          {isCredit && (
            <Stack
              direction="row"
              sx={{ alignItems: 'center', gap: 1, flexWrap: 'wrap' }}
            >
              <Typography variant="caption" color="text.secondary">
                Disponible después:
              </Typography>
              <Typography
                variant="caption"
                sx={{
                  fontWeight: 600,
                  color: isOverLimit ? 'error.main' : 'text.primary',
                }}
              >
                {formatBalance(availableAfter, account.currency)}
              </Typography>
            </Stack>
          )}

          {isNegativeAfter && (
            <Typography variant="caption" sx={{ color: 'error.main', mt: 0.5 }}>
              Esta transacción dejaría la cuenta en negativo
            </Typography>
          )}

          {isOverLimit && (
            <Typography variant="caption" sx={{ color: 'error.main', mt: 0.5 }}>
              Esta transacción superaría la línea de crédito
            </Typography>
          )}
        </Stack>
      </Stack>
    </Box>
  );
}
