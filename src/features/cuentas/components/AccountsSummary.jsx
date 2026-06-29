import { useMemo } from 'react';

import { Box, Card, Divider, Stack, Typography } from '@mui/material';

import { Iconify } from '@/components/iconify';
import { resolveIcon } from '@/icons/registry';

import {
  ACCOUNT_TYPE,
  ACCOUNT_TYPE_ICON,
  ACCOUNT_TYPE_LABEL,
} from '@/features/cuentas/constants';
import { formatBalance, getAccountNetWorthAmount } from '@/features/cuentas/utils';

/**
 * Mini card de estadística por tipo de cuenta (BANK / CASH / etc.).
 *
 * @param {object} props - Props del componente.
 * @param {string} props.type - `ACCOUNT_TYPE`.
 * @param {number} props.count - Cantidad de cuentas activas de ese tipo.
 * @returns {JSX.Element} Stack horizontal con icono + count + label.
 */
function TypeStat({ type, count }) {
  return (
    <Stack direction="row" sx={{ alignItems: 'center', gap: 1.5 }}>
      <Box
        sx={{
          width: 36,
          height: 36,
          borderRadius: 1,
          display: 'grid',
          placeItems: 'center',
          bgcolor: 'rgba(255,255,255,0.2)',
          color: 'common.white',
          flexShrink: 0,
        }}
      >
        <Iconify icon={resolveIcon(ACCOUNT_TYPE_ICON[type])} width={20} />
      </Box>
      <Stack sx={{ minWidth: 0 }}>
        <Typography variant="h6" sx={{ lineHeight: 1, color: 'common.white' }}>
          {count}
        </Typography>
        <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.72)' }}>
          {ACCOUNT_TYPE_LABEL[type]}
        </Typography>
      </Stack>
    </Stack>
  );
}

/**
 * Hero card del listado de cuentas: gradient con patrimonio neto, breakdown
 * por moneda (si hay multi-moneda) y mini stats por tipo de cuenta.
 *
 * Solo considera cuentas no archivadas para los totales.
 *
 * @param {object} props - Props del componente.
 * @param {Array} props.accounts - Lista de cuentas (puede incluir archivadas; las filtra internamente).
 * @returns {JSX.Element} Card hero.
 */
export default function AccountsSummary({ accounts }) {
  const stats = useMemo(() => {
    const active = (accounts ?? []).filter((a) => !a.is_archived);

    const totalsByCurrency = new Map();
    const countByType = {
      [ACCOUNT_TYPE.BANK]: 0,
      [ACCOUNT_TYPE.CASH]: 0,
      [ACCOUNT_TYPE.CREDIT]: 0,
      [ACCOUNT_TYPE.SAVINGS]: 0,
    };

    active.forEach((account) => {
      const amount = getAccountNetWorthAmount(account);
      totalsByCurrency.set(
        account.currency,
        (totalsByCurrency.get(account.currency) || 0) + amount,
      );
      countByType[account.type] = (countByType[account.type] || 0) + 1;
    });

    return {
      active,
      countActive: active.length,
      totals: Array.from(totalsByCurrency.entries()).map(([currency, total]) => ({
        currency,
        total,
      })),
      countByType,
    };
  }, [accounts]);

  if (stats.countActive === 0) return null;

  return (
    <Card
      sx={(theme) => ({
        p: { xs: 3, md: 4 },
        mb: 3,
        color: 'common.white',
        background: `linear-gradient(135deg, ${theme.palette.primary.darker} 0%, ${theme.palette.primary.main} 60%, ${theme.palette.primary.light} 100%)`,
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
          gap: { xs: 3, md: 4 },
          alignItems: { md: 'center' },
          justifyContent: 'space-between',
          position: 'relative',
          zIndex: 1,
        }}
      >
        <Stack spacing={1} sx={{ minWidth: 0 }}>
          <Typography
            variant="overline"
            sx={{ color: 'rgba(255,255,255,0.72)' }}
          >
            Patrimonio neto
          </Typography>
          <Stack
            direction="row"
            sx={{ alignItems: 'baseline', gap: 1.5, flexWrap: 'wrap' }}
          >
            {stats.totals.map(({ currency, total }, index) => (
              <Stack key={currency} direction="row" sx={{ alignItems: 'baseline', gap: 1.5 }}>
                {index > 0 && (
                  <Typography variant="h6" sx={{ color: 'rgba(255,255,255,0.4)' }}>
                    ·
                  </Typography>
                )}
                <Typography variant="h3" sx={{ color: 'common.white', lineHeight: 1.1 }}>
                  {formatBalance(total, currency)}
                </Typography>
              </Stack>
            ))}
          </Stack>
          <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.72)' }}>
            {stats.countActive}{' '}
            {stats.countActive === 1 ? 'cuenta activa' : 'cuentas activas'} ·
            tarjetas descontadas como deuda
          </Typography>
        </Stack>

        <Divider
          orientation="vertical"
          flexItem
          sx={{
            borderColor: 'rgba(255,255,255,0.16)',
            display: { xs: 'none', md: 'block' },
          }}
        />

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: 'repeat(2, 1fr)', sm: 'repeat(4, 1fr)' },
            gap: { xs: 2, md: 3 },
          }}
        >
          {Object.values(ACCOUNT_TYPE).map((type) => (
            <TypeStat key={type} type={type} count={stats.countByType[type]} />
          ))}
        </Box>
      </Stack>
    </Card>
  );
}
