import { useNavigate } from "react-router";

import { Alert, Box, Button, Grid, Stack, Typography } from "@mui/material";
import { useTheme } from "@mui/material/styles";

import { SeoIllustration } from "@/assets/illustrations";
import { Iconify } from "@/components/iconify";
import { Label } from "@/components/label";
import { resolveIcon } from "@/icons/registry";
import { DashboardContent } from "@/layouts/dashboard";

import { useMockedUser } from "@/auth/hooks";
import { AppAreaInstalled } from "@/sections/overview/app/app-area-installed";
import { AppCurrentDownload } from "@/sections/overview/app/app-current-download";
import { AppFeatured } from "@/sections/overview/app/app-featured";
import { AppWelcome } from "@/sections/overview/app/app-welcome";
import { AppWidgetSummary } from "@/sections/overview/app/app-widget-summary";

import AccountsTable from "@/features/home/components/AccountsTable";
import BudgetsWidget from "@/features/home/components/BudgetsWidget";
import GoalsWidget from "@/features/home/components/GoalsWidget";
import { FEATURED_SLIDES } from "@/features/home/data/featuredSlides";
import { useDashboardData } from "@/features/home/hooks/useDashboardData";
import {
  TRANSACTION_KIND,
  TRANSACTION_KIND_LABEL,
  TRANSACTION_KIND_COLOR,
} from "@/features/transacciones/constants";
import {
  formatAmount,
  getKindAmountColor,
  getKindSign,
} from "@/features/transacciones/utils";

const formatDateShort = (isoDate) => {
  if (!isoDate) return "";
  const d = new Date(`${isoDate}T00:00:00`);
  return d.toLocaleDateString("es-AR", { day: "2-digit", month: "short" });
};

/**
 * Card compacto con la lista de las últimas transacciones del usuario.
 * @param {object} props - Props.
 * @param {Array} props.transactions - Lista de transacciones.
 * @returns {JSX.Element} Card.
 */
function RecentTransactions({ transactions }) {
  const navigate = useNavigate();

  return (
    <Box
      sx={{
        p: 3,
        borderRadius: 2,
        bgcolor: "background.paper",
        boxShadow: (theme) => theme.customShadows?.card,
      }}
    >
      <Stack
        direction="row"
        sx={{ alignItems: "center", justifyContent: "space-between", mb: 2 }}
      >
        <Typography variant="h6">Últimas transacciones</Typography>
        <Button
          size="small"
          color="inherit"
          onClick={() => navigate("/transacciones")}
          endIcon={<Iconify icon="eva:arrow-ios-forward-fill" />}
        >
          Ver todas
        </Button>
      </Stack>

      {transactions.length === 0 ? (
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{ py: 4, textAlign: "center" }}
        >
          Todavía no registraste transacciones este año.
        </Typography>
      ) : (
        <Stack
          divider={
            <Box sx={{ borderTop: "1px dashed", borderColor: "divider" }} />
          }
        >
          {transactions.map((tx) => {
            const color = tx.account?.color ?? "#637381";
            return (
              <Stack
                key={tx.id}
                direction="row"
                sx={{ alignItems: "center", gap: 2, py: 1.5 }}
              >
                <Box
                  sx={{
                    width: 40,
                    height: 40,
                    borderRadius: 1.5,
                    display: "grid",
                    placeItems: "center",
                    color,
                    bgcolor: `${color}1F`,
                    flexShrink: 0,
                  }}
                >
                  <Iconify
                    icon={resolveIcon(tx.account?.icon || "wallet")}
                    width={20}
                  />
                </Box>

                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography variant="subtitle2" noWrap>
                    {tx.description ||
                      tx.category?.name ||
                      (tx.kind === TRANSACTION_KIND.TRANSFER
                        ? "Transferencia interna"
                        : "—")}
                  </Typography>
                  <Stack
                    direction="row"
                    sx={{ alignItems: "center", gap: 1, mt: 0.25 }}
                  >
                    <Typography variant="caption" color="text.secondary">
                      {formatDateShort(tx.date)}
                    </Typography>
                    <Label
                      variant="soft"
                      color={TRANSACTION_KIND_COLOR[tx.kind]}
                    >
                      {TRANSACTION_KIND_LABEL[tx.kind]}
                    </Label>
                  </Stack>
                </Box>

                <Typography
                  variant="subtitle2"
                  sx={{ color: getKindAmountColor(tx.kind), flexShrink: 0 }}
                >
                  {getKindSign(tx.kind)}
                  {formatAmount(tx.amount, tx.account?.currency)}
                </Typography>
              </Stack>
            );
          })}
        </Stack>
      )}
    </Box>
  );
}

/**
 * Vista principal del dashboard de finanzas.
 *
 * Layout:
 *   ┌─────────────────────────┬────────────────────┐
 *   │ Welcome (saluda + CTA)  │ Cuentas / neto     │
 *   ├─────────────────────────┴────────────────────┤
 *   │ KPI: Ingresos │ KPI: Gastos │ KPI: Neto       │
 *   ├──────────────────────────┬───────────────────┤
 *   │ Donut: Top categorías    │ Area: Cash flow   │
 *   ├──────────────────────────┴───────────────────┤
 *   │ Tabla últimas transacciones                  │
 *   └──────────────────────────────────────────────┘
 *
 * Datos: 2 requests (accounts + transactions del año), todo lo demás
 * se calcula client-side via `useDashboardData`.
 *
 * @returns {JSX.Element} Dashboard.
 */
export function OverviewFinanceView() {
  const navigate = useNavigate();
  const theme = useTheme();
  const { user } = useMockedUser();
  const dashboard = useDashboardData();

  if (dashboard.isLoading) {
    return (
      <DashboardContent maxWidth="xl">
        <Stack sx={{ alignItems: "center", py: 8 }}>
          <Typography variant="body2" color="text.secondary">
            Cargando tu información financiera...
          </Typography>
        </Stack>
      </DashboardContent>
    );
  }

  if (dashboard.error) {
    return (
      <DashboardContent maxWidth="xl">
        <Alert severity="error">
          No se pudo cargar la información del dashboard. Intenta de nuevo en un
          momento.
        </Alert>
      </DashboardContent>
    );
  }

  return (
    <DashboardContent maxWidth="xl">
      <Grid container spacing={3}>
        {/* Welcome con CTA */}
        <Grid size={{ xs: 12, md: 8 }}>
          <AppWelcome
            title={`Hola, ${user?.first_name || user?.displayName} 👋`}
            description="Acá vas a ver el resumen de tus finanzas: patrimonio neto, ingresos y gastos del mes, top categorías y movimientos recientes."
            img={<SeoIllustration hideBackground />}
            action={
              <Button
                variant="contained"
                color="primary"
                onClick={() => navigate("/transacciones/nueva")}
                startIcon={<Iconify icon={resolveIcon("plus")} />}
              >
                Nueva transacción
              </Button>
            }
          />
        </Grid>

        {/* Featured carousel (Minimals) con contenido de la app */}
        <Grid size={{ xs: 12, md: 4 }}>
          <AppFeatured list={FEATURED_SLIDES} />
        </Grid>

        {/* KPIs */}
        <Grid size={{ xs: 12, md: 4 }}>
          <AppWidgetSummary
            title="Ingresos del mes"
            percent={Number(dashboard.incomeChange.toFixed(1))}
            total={dashboard.income}
            chart={{
              colors: [theme.palette.success.main],
              categories: dashboard.cashflow.categories,
              series: dashboard.sparkIncome,
            }}
          />
        </Grid>

        <Grid size={{ xs: 12, md: 4 }}>
          <AppWidgetSummary
            title="Gastos del mes"
            percent={Number(dashboard.expenseChange.toFixed(1))}
            total={dashboard.expense}
            chart={{
              colors: [theme.palette.error.main],
              categories: dashboard.cashflow.categories,
              series: dashboard.sparkExpense,
            }}
          />
        </Grid>

        <Grid size={{ xs: 12, md: 4 }}>
          <AppWidgetSummary
            title="Neto del mes"
            percent={Number(dashboard.netChange.toFixed(1))}
            total={dashboard.net}
            chart={{
              colors: [theme.palette.info.main],
              categories: dashboard.cashflow.categories,
              series: dashboard.sparkNet,
            }}
          />
        </Grid>

        {/* Donut: top categorías de gasto */}
        <Grid size={{ xs: 12, md: 6, lg: 4 }}>
          {dashboard.topCategories.length > 0 ? (
            <AppCurrentDownload
              title="Top categorías de gasto"
              subheader={`Este mes — ${dashboard.topCategories.length} ${dashboard.topCategories.length === 1 ? "categoría" : "categorías"}`}
              chart={{
                colors: dashboard.topCategories.map((c) => c.color),
                series: dashboard.topCategories.map((c) => ({
                  label: c.label,
                  value: c.value,
                })),
              }}
            />
          ) : (
            <Box
              sx={{
                p: 3,
                height: "100%",
                borderRadius: 2,
                bgcolor: "background.paper",
                boxShadow: (t) => t.customShadows?.card,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                textAlign: "center",
              }}
            >
              <Typography variant="h6" sx={{ mb: 1 }}>
                Top categorías de gasto
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Sin gastos registrados este mes.
              </Typography>
            </Box>
          )}
        </Grid>

        {/* Area chart: cash flow últimos 6 meses */}
        <Grid size={{ xs: 12, md: 6, lg: 8 }}>
          <AppAreaInstalled
            title="Flujo de caja (últimos meses)"
            subheader={`Últimos ${dashboard.cashflow.categories.length} meses`}
            chart={{
              categories: dashboard.cashflow.categories,
              colors: [theme.palette.success.main, theme.palette.error.main],
              series: [
                {
                  name: String(new Date().getFullYear()),
                  data: [
                    { name: "Ingresos", data: dashboard.cashflow.incomeSeries },
                    { name: "Gastos", data: dashboard.cashflow.expenseSeries },
                  ],
                },
              ],
            }}
          />
        </Grid>

        {/* Widgets de presupuestos + objetivos */}
        <Grid size={{ xs: 12, md: 6 }}>
          <BudgetsWidget />
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <GoalsWidget />
        </Grid>

        {/* Últimas transacciones + tabla de cuentas */}
        <Grid size={{ xs: 12, lg: 7 }}>
          <RecentTransactions transactions={dashboard.recentTransactions} />
        </Grid>

        <Grid size={{ xs: 12, lg: 5 }}>
          <AccountsTable
            title="Mis cuentas"
            subheader={
              dashboard.activeAccountsCount === 1
                ? '1 cuenta activa'
                : `${dashboard.activeAccountsCount} cuentas activas`
            }
            accounts={dashboard.activeAccounts ?? []}
          />
        </Grid>
      </Grid>
    </DashboardContent>
  );
}
