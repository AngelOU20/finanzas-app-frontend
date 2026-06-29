import { useMemo } from 'react';

import { Box, Card, Stack, Typography } from '@mui/material';

import { Iconify } from '@/components/iconify';
import { resolveIcon } from '@/icons/registry';

import { TRANSACTION_KIND } from '@/features/transacciones/constants';
import { formatAmount } from '@/features/transacciones/utils';

/**
 * Card individual de KPI.
 *
 * @param {object} props - Props del componente.
 * @param {string} props.label - Texto del KPI.
 * @param {number} props.count - Cantidad de movimientos.
 * @param {string} props.total - Monto formateado.
 * @param {string} props.iconKey - Key del registry para el icono.
 * @param {string} props.color - Color del icono y borde (token MUI).
 * @returns {JSX.Element} Card.
 */
function SummaryCard({ label, count, total, iconKey, color }) {
  return (
    <Card sx={{ p: 2.5, flex: '1 1 200px', minWidth: 220 }}>
      <Stack direction="row" sx={{ alignItems: 'center', gap: 2 }}>
        <Box
          sx={{
            width: 56,
            height: 56,
            borderRadius: '50%',
            display: 'grid',
            placeItems: 'center',
            color,
            bgcolor: `${color}1F`,
            flexShrink: 0,
          }}
        >
          <Iconify icon={resolveIcon(iconKey)} width={28} />
        </Box>
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="overline" color="text.secondary">
            {label}
          </Typography>
          <Typography variant="caption" color="text.disabled" sx={{ display: 'block' }}>
            {count} {count === 1 ? 'movimiento' : 'movimientos'}
          </Typography>
          <Typography variant="subtitle1" noWrap>
            {total}
          </Typography>
        </Box>
      </Stack>
    </Card>
  );
}

/**
 * 4 KPI cards: total ingresos, total gastos, total transferencias, neto.
 * El cálculo se hace en el frontend sobre el array de transacciones
 * filtradas. Si hay múltiples monedas, agrupa por moneda y muestra la
 * primera (mejorable a futuro con un toggle).
 *
 * @param {object} props - Props del componente.
 * @param {Array} props.transactions - Lista de transacciones del response.
 * @returns {JSX.Element} 4 cards horizontales.
 */
export default function TransactionsSummary({ transactions }) {
  const stats = useMemo(() => {
    let income = 0;
    let expense = 0;
    let transfer = 0;
    let incomeCount = 0;
    let expenseCount = 0;
    let transferCount = 0;
    let currency = 'ARS';

    (transactions ?? []).forEach((tx) => {
      const amount = Number.parseFloat(tx.amount) || 0;
      // Asumimos primera moneda encontrada para el formato del total
      currency = tx.account?.currency ?? currency;

      if (tx.kind === TRANSACTION_KIND.INCOME) {
        income += amount;
        incomeCount += 1;
      } else if (tx.kind === TRANSACTION_KIND.EXPENSE) {
        expense += amount;
        expenseCount += 1;
      } else if (tx.kind === TRANSACTION_KIND.TRANSFER) {
        transfer += amount;
        transferCount += 1;
      }
    });

    const net = income - expense;

    return {
      income,
      expense,
      transfer,
      net,
      incomeCount,
      expenseCount,
      transferCount,
      currency,
    };
  }, [transactions]);

  return (
    <Stack
      direction="row"
      sx={{ gap: 2, flexWrap: 'wrap', mb: 3 }}
    >
      <SummaryCard
        label="Ingresos"
        count={stats.incomeCount}
        total={formatAmount(stats.income, stats.currency)}
        iconKey="arrow-up"
        color="#00A76F"
      />
      <SummaryCard
        label="Gastos"
        count={stats.expenseCount}
        total={formatAmount(stats.expense, stats.currency)}
        iconKey="arrow-down"
        color="#FF5630"
      />
      <SummaryCard
        label="Transferencias"
        count={stats.transferCount}
        total={formatAmount(stats.transfer, stats.currency)}
        iconKey="archive"
        color="#00B8D9"
      />
      <SummaryCard
        label="Neto"
        count={stats.incomeCount + stats.expenseCount}
        total={formatAmount(stats.net, stats.currency)}
        iconKey="chart"
        color={stats.net >= 0 ? '#00A76F' : '#FF5630'}
      />
    </Stack>
  );
}
