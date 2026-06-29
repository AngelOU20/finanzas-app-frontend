import { useMemo } from 'react';

import { useAccounts } from '@/features/cuentas/hooks/useAccounts';
import { getAccountNetWorthAmount } from '@/features/cuentas/utils';
import { TRANSACTION_KIND } from '@/features/transacciones/constants';
import { useTransactions } from '@/features/transacciones/hooks/useTransactions';

import { OTHERS_COLOR, TOP_CATEGORIES_COUNT } from '../constants';
import {
  computePercentChange,
  getMonthsInRange,
  getPreviousRange,
  getYearMonthFromIsoDate,
} from '../utils';

/**
 * Helper: monto numérico positivo de una tx.
 *
 * @param {object} tx - Transacción.
 * @returns {number}
 */
const txAmount = (tx) => Number.parseFloat(tx.amount) || 0;

/**
 * Suma el patrimonio neto de las cuentas activas en la moneda dada.
 * En tarjetas, `current_balance` representa deuda y resta.
 *
 * @param {Array} accounts - Lista de cuentas.
 * @param {string} currency - ISO 4217.
 * @returns {number}
 */
const sumActiveBalances = (accounts, currency) =>
  accounts
    .filter((a) => !a.is_archived && a.currency === currency)
    .reduce((acc, account) => acc + getAccountNetWorthAmount(account), 0);

/**
 * Filtra una lista de tx por moneda (la moneda de la cuenta de la tx).
 * En TRANSFER chequeamos ambas cuentas — si alguna está en la moneda
 * pedida la dejamos pasar (después al sumar, las transferencias entre
 * cuentas propias de la **misma** moneda netean a 0).
 *
 * @param {Array} transactions - Tx.
 * @param {string} currency - ISO 4217.
 * @returns {Array} Filtradas.
 */
const filterByCurrency = (transactions, currency) =>
  transactions.filter((tx) => {
    if (tx.account?.currency === currency) return true;
    if (tx.kind === TRANSACTION_KIND.TRANSFER && tx.to_account?.currency === currency)
      return true;
    return false;
  });

/**
 * Suma neta de una tx para una cuenta de la moneda dada:
 * - INCOME: +amount (entra a una cuenta de la moneda)
 * - EXPENSE: -amount (sale de una cuenta de la moneda)
 * - TRANSFER: 0 cuando ambas cuentas son de la misma moneda (movimiento
 *   interno). Si solo una pata es de la moneda buscada, +/- según
 *   dirección (caso raro de tx multimoneda, lo soportamos por las dudas).
 *
 * @param {object} tx - Transacción.
 * @param {string} currency - ISO 4217.
 * @returns {number} Delta neto.
 */
const netDeltaForCurrency = (tx, currency) => {
  const amount = txAmount(tx);
  const fromMatches = tx.account?.currency === currency;
  const toMatches = tx.to_account?.currency === currency;

  if (tx.kind === TRANSACTION_KIND.INCOME) return fromMatches ? amount : 0;
  if (tx.kind === TRANSACTION_KIND.EXPENSE) return fromMatches ? -amount : 0;
  if (tx.kind === TRANSACTION_KIND.TRANSFER) {
    if (fromMatches && toMatches) return 0; // intra-currency, neto
    if (fromMatches) return -amount;
    if (toMatches) return amount;
    return 0;
  }
  return 0;
};

/**
 * Hook agregador de la página de Reportes.
 *
 * Cómputos client-side desde:
 *   1. `GET /accounts/`                          → patrimonio neto actual
 *   2. `GET /transactions/?date_from=...&date_to=...&include_hidden=true`
 *
 * Devuelve KPIs del rango, evolución mensual del saldo, cashflow
 * comparativo (ingresos vs gastos por mes), top categorías de gasto y
 * de ingreso, y comparativas con el período anterior.
 *
 * **Multi-currency**: solo agrega tx en la moneda principal (la de la
 * cuenta más antigua del usuario). Mix multi-moneda queda fuera de
 * scope del MVP.
 *
 * @param {{ from: string, to: string }} range - Rango activo.
 * @returns {object} `{ ...data, isLoading, error, currency }`.
 */
export function useReportsData(range) {
  const accountsQuery = useAccounts();
  const transactionsQuery = useTransactions({
    date_from: range?.from,
    date_to: range?.to,
    include_hidden: true,
  });

  // Para el período anterior usamos otro fetch (mismas claves pero
  // distinto rango → TanStack los cachea por separado).
  const previousRange = useMemo(
    () => (range ? getPreviousRange(range) : null),
    [range],
  );
  const previousTransactionsQuery = useTransactions(
    previousRange
      ? {
          date_from: previousRange.from,
          date_to: previousRange.to,
          include_hidden: true,
        }
      : null,
  );

  const data = useMemo(() => {
    const accounts = accountsQuery.data ?? [];
    const transactions = transactionsQuery.data ?? [];
    const previousTransactions = previousTransactionsQuery.data ?? [];

    // --- 0. Moneda principal ---
    // Usamos la moneda de la cuenta activa más antigua. Si no hay
    // ninguna, fallback a ARS.
    const activeAccounts = accounts.filter((a) => !a.is_archived);
    const oldestAccount = [...activeAccounts].sort((a, b) =>
      String(a.created_at).localeCompare(String(b.created_at)),
    )[0];
    const currency = oldestAccount?.currency ?? 'ARS';

    // Tx ya filtradas a la moneda principal
    const txInCurrency = filterByCurrency(transactions, currency);
    const prevTxInCurrency = filterByCurrency(previousTransactions, currency);

    // --- 1. Patrimonio neto actual ---
    const totalBalanceNow = sumActiveBalances(accounts, currency);

    // --- 2. Evolución mensual del saldo ---
    // Caminamos hacia atrás desde "hoy": cada mes restamos el delta
    // neto del mes para llegar al saldo de cierre del mes anterior.
    const months = range ? getMonthsInRange(range) : [];

    // Buckets de delta neto por mes (sumando todas las tx del mes)
    const monthlyNet = new Map(months.map((m) => [m, 0]));
    txInCurrency.forEach((tx) => {
      const ym = getYearMonthFromIsoDate(tx.date);
      if (!monthlyNet.has(ym)) return;
      monthlyNet.set(ym, monthlyNet.get(ym) + netDeltaForCurrency(tx, currency));
    });

    // El último mes del rango cierra en el saldo actual (asumimos que
    // todas las tx del mes en curso ya están aplicadas al
    // `current_balance` del backend).
    //
    // Saldo al CIERRE del mes N = saldo actual (si N es el mes corriente)
    // Saldo al CIERRE del mes N-1 = saldo[N] - delta(N)
    const balanceEvolution = [];
    let runningBalance = totalBalanceNow;
    for (let i = months.length - 1; i >= 0; i -= 1) {
      const month = months[i];
      // Saldo al cierre de este mes (es el running antes de restarle
      // sus propias tx, porque venimos del mes siguiente).
      balanceEvolution.unshift({ month, balance: runningBalance });
      runningBalance -= monthlyNet.get(month) ?? 0;
    }

    // --- 3. KPIs del rango (excluye TRANSFER en KPIs financieros) ---
    let income = 0;
    let expense = 0;
    txInCurrency.forEach((tx) => {
      if (tx.kind === TRANSACTION_KIND.INCOME) income += txAmount(tx);
      else if (tx.kind === TRANSACTION_KIND.EXPENSE) expense += txAmount(tx);
    });
    const net = income - expense;
    const savingsRate = income > 0 ? (net / income) * 100 : 0;

    // --- 4. Comparativa con período anterior ---
    let prevIncome = 0;
    let prevExpense = 0;
    prevTxInCurrency.forEach((tx) => {
      if (tx.kind === TRANSACTION_KIND.INCOME) prevIncome += txAmount(tx);
      else if (tx.kind === TRANSACTION_KIND.EXPENSE) prevExpense += txAmount(tx);
    });
    const prevNet = prevIncome - prevExpense;

    const incomeChange = computePercentChange(income, prevIncome);
    const expenseChange = computePercentChange(expense, prevExpense);
    const netChange = computePercentChange(net, prevNet);
    const balanceChange = computePercentChange(
      totalBalanceNow,
      balanceEvolution[0]?.balance ?? totalBalanceNow,
    );

    // --- 5. Cashflow por mes (Ingresos vs Gastos, sin TRANSFER) ---
    const cashflow = months.map((m) => ({
      month: m,
      income: 0,
      expense: 0,
    }));
    const indexByMonth = new Map(months.map((m, idx) => [m, idx]));
    txInCurrency.forEach((tx) => {
      const idx = indexByMonth.get(getYearMonthFromIsoDate(tx.date));
      if (idx === undefined) return;
      if (tx.kind === TRANSACTION_KIND.INCOME) cashflow[idx].income += txAmount(tx);
      else if (tx.kind === TRANSACTION_KIND.EXPENSE)
        cashflow[idx].expense += txAmount(tx);
    });

    // --- 6. Top categorías de gasto e ingreso ---
    const groupByCategory = (txs, kind) => {
      const grouped = new Map();
      txs.forEach((tx) => {
        if (tx.kind !== kind) return;
        const cat = tx.category;
        const key = cat?.id ?? 'uncategorized';
        const existing = grouped.get(key) ?? {
          label: cat?.name ?? 'Sin categoría',
          color: cat?.color ?? '#637381',
          value: 0,
        };
        existing.value += txAmount(tx);
        grouped.set(key, existing);
      });
      const all = Array.from(grouped.values()).sort((a, b) => b.value - a.value);
      // Top N: el resto se agrupa en "Otros"
      const top = all.slice(0, TOP_CATEGORIES_COUNT);
      const rest = all.slice(TOP_CATEGORIES_COUNT);
      if (rest.length > 0) {
        const restTotal = rest.reduce((acc, item) => acc + item.value, 0);
        top.push({ label: 'Otros', color: OTHERS_COLOR, value: restTotal });
      }
      return top.map((c) => ({ ...c, value: Math.round(c.value) }));
    };

    const topExpenseCategories = groupByCategory(
      txInCurrency,
      TRANSACTION_KIND.EXPENSE,
    );
    const topIncomeCategories = groupByCategory(
      txInCurrency,
      TRANSACTION_KIND.INCOME,
    );

    return {
      currency,
      totalBalanceNow,
      balanceEvolution,
      balanceChange,
      months,
      income,
      expense,
      net,
      savingsRate,
      incomeChange,
      expenseChange,
      netChange,
      cashflow,
      topExpenseCategories,
      topIncomeCategories,
      previousRange,
    };
  }, [
    accountsQuery.data,
    transactionsQuery.data,
    previousTransactionsQuery.data,
    range,
    previousRange,
  ]);

  return {
    ...data,
    isLoading:
      accountsQuery.isLoading ||
      transactionsQuery.isLoading ||
      previousTransactionsQuery.isLoading,
    error:
      accountsQuery.error ||
      transactionsQuery.error ||
      previousTransactionsQuery.error,
  };
}
