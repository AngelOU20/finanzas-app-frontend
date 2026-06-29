import { useMemo } from "react";

import { getAccountNetWorthAmount } from "@/features/cuentas/utils";
import { useAccounts } from "@/features/cuentas/hooks/useAccounts";
import { TRANSACTION_KIND } from "@/features/transacciones/constants";
import { useTransactions } from "@/features/transacciones/hooks/useTransactions";

const MONTH_LABELS = [
  "Ene",
  "Feb",
  "Mar",
  "Abr",
  "May",
  "Jun",
  "Jul",
  "Ago",
  "Sep",
  "Oct",
  "Nov",
  "Dic",
];

const TOP_CATEGORIES_COUNT = 5;
const RECENT_TRANSACTIONS_COUNT = 5;
const CASHFLOW_MONTHS = 6;

/**
 * Helper: monto positivo derivado de la transacción.
 * @param {object} tx - Transacción del backend.
 * @returns {number} Monto como número.
 */
const txAmount = (tx) => Number.parseFloat(tx.amount) || 0;

/**
 * Hook agregador para la home page financiera.
 *
 * Hace 2 llamadas al backend:
 * 1. `GET /accounts/` → patrimonio neto agrupado por moneda.
 * 2. `GET /transactions/?year=<currentYear>` → todo lo del año para
 *    poder calcular: KPIs del mes actual, comparación vs mes anterior,
 *    cash flow de los últimos 6 meses, top categorías y últimas
 *    transacciones — todo client-side.
 *
 * Si el volumen anual crece a > ~5000 transacciones por usuario, vale
 * la pena pedir al backend un endpoint `/dashboard/summary/` que
 * devuelva los agregados pre-calculados (ver spec en la conversación
 * que dejamos con el backend dev).
 *
 * @returns {object} Datos agregados + loading/error.
 */
export function useDashboardData() {
  const now = useMemo(() => new Date(), []);
  const currentYear = now.getFullYear();
  const currentMonthIndex = now.getMonth(); // 0-11

  const accountsQuery = useAccounts();
  // Pedimos también las ocultas: aunque visualmente no aparecen en la
  // lista principal de tx, sí afectan saldos y consumo en el backend,
  // entonces los KPIs del mes, cashflow y top categorías deben tenerlas
  // en cuenta. El widget "Últimas transacciones" sí las filtra después.
  const transactionsQuery = useTransactions({
    year: String(currentYear),
    include_hidden: true,
  });

  const data = useMemo(() => {
    const accounts = accountsQuery.data ?? [];
    const transactions = transactionsQuery.data ?? [];

    // --- 1. Patrimonio neto por moneda (solo cuentas activas) ---
    const activeAccounts = accounts.filter((a) => !a.is_archived);
    const totalsByCurrency = new Map();
    activeAccounts.forEach((account) => {
      const amount = getAccountNetWorthAmount(account);
      totalsByCurrency.set(
        account.currency,
        (totalsByCurrency.get(account.currency) || 0) + amount,
      );
    });
    const balancesByCurrency = Array.from(totalsByCurrency.entries()).map(
      ([currency, total]) => ({ currency, total }),
    );
    const primaryCurrency = balancesByCurrency[0]?.currency ?? "ARS";
    const totalBalance = balancesByCurrency[0]?.total ?? 0;

    // Cuentas activas ordenadas por saldo/deuda absoluta descendente
    // (la tabla de cuentas en home las muestra en este orden).
    const sortedActiveAccounts = [...activeAccounts].sort(
      (a, b) =>
        Math.abs(Number.parseFloat(b.current_balance) || 0) -
        Math.abs(Number.parseFloat(a.current_balance) || 0),
    );

    // --- 2. Agrupación de transacciones por mes y kind ---
    const monthBuckets = Array.from({ length: 12 }, () => ({
      income: 0,
      expense: 0,
    }));

    transactions.forEach((tx) => {
      const txDate = new Date(`${tx.date}T00:00:00`);
      if (txDate.getFullYear() !== currentYear) return;
      const month = txDate.getMonth();
      const amount = txAmount(tx);
      if (tx.kind === TRANSACTION_KIND.INCOME) {
        monthBuckets[month].income += amount;
      } else if (tx.kind === TRANSACTION_KIND.EXPENSE) {
        monthBuckets[month].expense += amount;
      }
    });

    // --- 3. KPIs del mes actual vs mes anterior ---
    const currentMonth = monthBuckets[currentMonthIndex];
    const previousMonth =
      currentMonthIndex > 0
        ? monthBuckets[currentMonthIndex - 1]
        : { income: 0, expense: 0 };

    const computePercent = (current, previous) => {
      if (previous === 0) return current > 0 ? 100 : 0;
      return ((current - previous) / previous) * 100;
    };

    const incomeChange = computePercent(
      currentMonth.income,
      previousMonth.income,
    );
    const expenseChange = computePercent(
      currentMonth.expense,
      previousMonth.expense,
    );
    const netCurrent = currentMonth.income - currentMonth.expense;
    const netPrevious = previousMonth.income - previousMonth.expense;
    const netChange = computePercent(netCurrent, netPrevious);

    // --- 4. Cash flow últimos 6 meses ---
    const startMonth = Math.max(0, currentMonthIndex - (CASHFLOW_MONTHS - 1));
    const cashflowSlice = monthBuckets.slice(startMonth, currentMonthIndex + 1);
    const cashflowLabels = MONTH_LABELS.slice(
      startMonth,
      currentMonthIndex + 1,
    );

    const cashflow = {
      categories: cashflowLabels,
      incomeSeries: cashflowSlice.map((m) => Math.round(m.income)),
      expenseSeries: cashflowSlice.map((m) => Math.round(m.expense)),
    };

    // Sparkline mini-charts: 6 últimos meses para cada KPI
    const sparkIncome = cashflow.incomeSeries;
    const sparkExpense = cashflow.expenseSeries;
    const sparkNet = cashflow.incomeSeries.map(
      (income, idx) => income - cashflow.expenseSeries[idx],
    );

    // --- 5. Top categorías de gasto del mes actual ---
    const categoryTotalsCurrentMonth = new Map();
    transactions.forEach((tx) => {
      if (tx.kind !== TRANSACTION_KIND.EXPENSE) return;
      const txDate = new Date(`${tx.date}T00:00:00`);
      if (
        txDate.getFullYear() !== currentYear ||
        txDate.getMonth() !== currentMonthIndex
      ) {
        return;
      }
      const categoryName = tx.category?.name ?? "Sin categoría";
      const categoryColor = tx.category?.color ?? "#637381";
      const key = `${categoryName}__${categoryColor}`;
      const existing = categoryTotalsCurrentMonth.get(key) ?? {
        label: categoryName,
        color: categoryColor,
        value: 0,
      };
      existing.value += txAmount(tx);
      categoryTotalsCurrentMonth.set(key, existing);
    });

    const topCategories = Array.from(categoryTotalsCurrentMonth.values())
      .sort((a, b) => b.value - a.value)
      .slice(0, TOP_CATEGORIES_COUNT)
      .map((c) => ({ ...c, value: Math.round(c.value) }));

    // --- 6. Últimas transacciones ---
    // Acá SÍ filtramos las ocultas: el usuario las marcó como "no
    // quiero verlas en listados", el widget del home debe respetar eso.
    const recentTransactions = transactions
      .filter((tx) => !tx.is_hidden)
      .sort((a, b) => {
        // El listado del backend ya viene ordenado por -date, -created_at,
        // pero por seguridad ordenamos de nuevo.
        if (a.date === b.date) {
          return new Date(b.created_at) - new Date(a.created_at);
        }
        return new Date(b.date) - new Date(a.date);
      })
      .slice(0, RECENT_TRANSACTIONS_COUNT);

    return {
      // KPIs
      totalBalance,
      balancesByCurrency,
      primaryCurrency,
      income: currentMonth.income,
      expense: currentMonth.expense,
      net: netCurrent,
      incomeChange,
      expenseChange,
      netChange,
      // Charts
      sparkIncome,
      sparkExpense,
      sparkNet,
      cashflow,
      topCategories,
      // Lista
      recentTransactions,
      // Cuentas (para mostrar si está vacío o en la tabla del home)
      activeAccountsCount: activeAccounts.length,
      activeAccounts: sortedActiveAccounts,
    };
  }, [
    accountsQuery.data,
    transactionsQuery.data,
    currentYear,
    currentMonthIndex,
  ]);

  return {
    ...data,
    isLoading: accountsQuery.isLoading || transactionsQuery.isLoading,
    error: accountsQuery.error || transactionsQuery.error,
  };
}
