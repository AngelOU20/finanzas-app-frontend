import { useState } from "react";
import { useNavigate, useParams } from "react-router";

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
} from "@mui/material";
import { usePopover } from "minimal-shared/hooks";

import { CustomBreadcrumbs } from "@/components/custom-breadcrumbs";
import { CustomPopover } from "@/components/custom-popover";
import { Iconify } from "@/components/iconify";
import { Label } from "@/components/label";
import { toast } from "@/components/snackbar";
import { DashboardContent } from "@/layouts/dashboard";
import { resolveIcon } from "@/icons/registry";
import { paths } from "@/routes/paths";

import ConfirmDeleteDialog from "@/features/categorias/components/ConfirmDeleteDialog";
import { formatBalance } from "@/features/cuentas/utils";
import AddContributionDialog from "@/features/objetivos/components/AddContributionDialog";
import GoalProgressRadial from "@/features/objetivos/components/GoalProgressRadial";
import { useArchiveGoal } from "@/features/objetivos/hooks/useArchiveGoal";
import { useDeleteContribution } from "@/features/objetivos/hooks/useDeleteContribution";
import { useGoal } from "@/features/objetivos/hooks/useGoal";
import { useGoalContributions } from "@/features/objetivos/hooks/useGoalContributions";
import { useUpdateGoal } from "@/features/objetivos/hooks/useUpdateGoal";
import {
  formatMonthsRemaining,
  formatTargetDate,
  getGoalVisualStatus,
  getPercentRounded,
  getStatusLabel,
} from "@/features/objetivos/utils";

const formatDateLong = (isoDate) => {
  if (!isoDate) return "";
  const d = new Date(`${isoDate}T00:00:00`);
  return d.toLocaleDateString("es-AR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

/**
 * Card pequeño con una métrica del objetivo.
 *
 * @param {object} props - Props del componente.
 * @param {string} props.label - Etiqueta.
 * @param {string} props.value - Valor formateado.
 * @param {string} props.iconKey - Icono.
 * @param {string} props.color - Color hex del icono.
 * @returns {JSX.Element} Card.
 */
function StatCard({ label, value, iconKey, color }) {
  return (
    <Card sx={{ p: 2.5, flex: "1 1 200px", minWidth: 200 }}>
      <Stack direction="row" sx={{ alignItems: "center", gap: 2 }}>
        <Box
          sx={{
            width: 48,
            height: 48,
            borderRadius: "50%",
            display: "grid",
            placeItems: "center",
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
 * Página de detalle de un objetivo.
 *
 * Layout:
 * 1. Hero con icono grande + nombre + radial progress + acciones
 * 2. 3 stat cards: Faltante, Ritmo necesario, Tiempo restante
 * 3. Historial de aportes (lista con borrar)
 * 4. Dialog para agregar aporte
 *
 * @returns {JSX.Element} Página.
 */
export default function GoalDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const menu = usePopover();

  const { data: goal, isLoading, error } = useGoal(id);
  const { data: contributions, isLoading: isLoadingContributions } =
    useGoalContributions(id);
  const archiveGoal = useArchiveGoal();
  const updateGoal = useUpdateGoal();
  const deleteContribution = useDeleteContribution();

  const [confirmArchive, setConfirmArchive] = useState(false);
  const [contributionDialogOpen, setContributionDialogOpen] = useState(false);
  const [contributionToDelete, setContributionToDelete] = useState(null);

  const handleArchive = () => {
    archiveGoal.mutate(Number(id), {
      onSuccess: () => {
        toast.success("Objetivo archivado.");
        navigate("/objetivos");
      },
      onError: () => toast.error("No se pudo archivar el objetivo."),
      onSettled: () => setConfirmArchive(false),
    });
  };

  const handleUnarchive = () => {
    updateGoal.mutate(
      { id: Number(id), payload: { is_archived: false } },
      {
        onSuccess: () => toast.success("Objetivo desarchivado."),
        onError: () => toast.error("No se pudo desarchivar el objetivo."),
      },
    );
  };

  const handleConfirmDeleteContribution = () => {
    if (!contributionToDelete) return;
    deleteContribution.mutate(
      { goalId: Number(id), contributionId: contributionToDelete.id },
      {
        onSuccess: () => {
          toast.success("Aporte revertido.");
          setContributionToDelete(null);
        },
        onError: () => toast.error("No se pudo revertir el aporte."),
      },
    );
  };

  if (isLoading) {
    return (
      <DashboardContent>
        <Stack sx={{ alignItems: "center", py: 8 }}>
          <CircularProgress />
        </Stack>
      </DashboardContent>
    );
  }

  if (error || !goal) {
    return (
      <DashboardContent>
        <Alert severity="error">
          No se pudo cargar este objetivo o no existe.
        </Alert>
      </DashboardContent>
    );
  }

  const color = goal.color || "#637381";
  const status = getGoalVisualStatus(goal);
  const percent = getPercentRounded(goal);
  const isCompleted = goal.is_completed;
  const isArchived = goal.is_archived;

  return (
    <DashboardContent>
      <CustomBreadcrumbs
        heading={goal.name}
        links={[
          { name: "Inicio", href: paths.dashboard.root },
          { name: "Objetivos", href: "/objetivos" },
          { name: goal.name },
        ]}
        action={
          <Stack direction="row" sx={{ gap: 1.5 }}>
            {!isArchived && !isCompleted && (
              <Button
                variant="contained"
                color="primary"
                onClick={() => setContributionDialogOpen(true)}
                startIcon={<Iconify icon={resolveIcon("plus")} />}
              >
                Nuevo aporte
              </Button>
            )}
            <Button
              variant="outlined"
              color="inherit"
              onClick={() => navigate(`/objetivos/${id}/editar`)}
              startIcon={<Iconify icon={resolveIcon("edit")} />}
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

      <CustomPopover
        open={menu.open}
        anchorEl={menu.anchorEl}
        onClose={menu.onClose}
      >
        <MenuList>
          {isArchived ? (
            <MenuItem
              onClick={() => {
                menu.onClose();
                handleUnarchive();
              }}
              sx={{ color: "success.main" }}
            >
              <Iconify icon={resolveIcon("unarchive")} />
              Desarchivar
            </MenuItem>
          ) : (
            <MenuItem
              onClick={() => {
                menu.onClose();
                setConfirmArchive(true);
              }}
              sx={{ color: "warning.main" }}
            >
              <Iconify icon={resolveIcon("archive")} />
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
          color: "common.white",
          background: `linear-gradient(135deg, ${theme.palette.primary.darker} 0%, ${color} 100%)`,
          position: "relative",
          overflow: "hidden",
          "&::before": {
            content: '""',
            position: "absolute",
            top: -80,
            right: -80,
            width: 240,
            height: 240,
            borderRadius: "50%",
            bgcolor: "rgba(255,255,255,0.08)",
          },
        })}
      >
        <Stack
          direction={{ xs: "column", md: "row" }}
          sx={{
            gap: 4,
            alignItems: { md: "center" },
            justifyContent: "space-between",
            position: "relative",
          }}
        >
          <Stack
            direction="row"
            sx={{ alignItems: "center", gap: 2.5, flex: 1, minWidth: 0 }}
          >
            <Box
              sx={{
                width: 72,
                height: 72,
                borderRadius: 2,
                bgcolor: "rgba(255,255,255,0.2)",
                display: "grid",
                placeItems: "center",
                flexShrink: 0,
              }}
            >
              <Iconify icon={resolveIcon(goal.icon || "target")} width={40} />
            </Box>
            <Stack sx={{ minWidth: 0 }}>
              <Typography
                variant="overline"
                sx={{ color: "rgba(255,255,255,0.72)" }}
              >
                Avance: {percent}%
              </Typography>
              <Typography variant="h3" sx={{ lineHeight: 1.1 }}>
                {formatBalance(goal.current_amount, goal.currency)}
              </Typography>
              <Typography
                variant="body2"
                sx={{ color: "rgba(255,255,255,0.86)", mt: 0.5 }}
              >
                de {formatBalance(goal.target_amount, goal.currency)}
              </Typography>
              <Stack direction="row" sx={{ mt: 1, gap: 1, flexWrap: "wrap" }}>
                <Label
                  variant="filled"
                  sx={{
                    bgcolor: "rgba(255,255,255,0.18)",
                    color: "common.white",
                  }}
                >
                  {getStatusLabel(status)}
                </Label>
                {goal.target_date && (
                  <Label
                    variant="filled"
                    sx={{
                      bgcolor: "rgba(255,255,255,0.18)",
                      color: "common.white",
                    }}
                  >
                    Meta: {formatTargetDate(goal.target_date)}
                  </Label>
                )}
                {isArchived && (
                  <Label variant="filled" color="warning">
                    Archivado
                  </Label>
                )}
              </Stack>
              {goal.linked_account && (
                <Typography
                  variant="caption"
                  sx={{ color: "rgba(255,255,255,0.72)", mt: 1 }}
                >
                  Cuenta vinculada: {goal.linked_account.name}
                </Typography>
              )}
            </Stack>
          </Stack>

          {/* Radial */}
          <Box sx={{ width: 180, flexShrink: 0 }}>
            <GoalProgressRadial
              value={percent}
              color={color}
              size={180}
              label={isCompleted ? "Completado" : "Avance"}
            />
          </Box>
        </Stack>
      </Card>

      {/* Stats */}
      <Stack direction="row" sx={{ gap: 2, flexWrap: "wrap", mb: 3 }}>
        <StatCard
          label="Te falta"
          value={formatBalance(goal.remaining, goal.currency)}
          iconKey="arrow-up"
          color={isCompleted ? "#00A76F" : "#FF5630"}
        />
        <StatCard
          label="Ritmo necesario"
          value={
            goal.monthly_pace_needed
              ? `${formatBalance(goal.monthly_pace_needed, goal.currency)} / mes`
              : "—"
          }
          iconKey="chart"
          color="#00B8D9"
        />
        <StatCard
          label="Tiempo restante"
          value={
            goal.months_remaining === null ||
            goal.months_remaining === undefined
              ? "Sin fecha"
              : formatMonthsRemaining(goal.months_remaining)
          }
          iconKey="settings"
          color="#7635DC"
        />
      </Stack>

      {/* Descripción */}
      {goal.description && (
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Typography variant="subtitle2" sx={{ mb: 1 }}>
              Descripción
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {goal.description}
            </Typography>
          </CardContent>
        </Card>
      )}

      {/* Historial de aportes */}
      <Card>
        <CardContent>
          <Stack
            direction="row"
            sx={{
              alignItems: "center",
              justifyContent: "space-between",
              mb: 2,
            }}
          >
            <Stack>
              <Typography variant="h6">Historial de aportes</Typography>
              <Typography variant="body2" color="text.secondary">
                Cada aporte suma al avance del objetivo
              </Typography>
            </Stack>
            {!isArchived && !isCompleted && (
              <Button
                variant="outlined"
                onClick={() => setContributionDialogOpen(true)}
                startIcon={<Iconify icon={resolveIcon("plus")} />}
              >
                Nuevo aporte
              </Button>
            )}
          </Stack>

          {isLoadingContributions ? (
            <Stack sx={{ alignItems: "center", py: 4 }}>
              <CircularProgress />
            </Stack>
          ) : !contributions?.length ? (
            <Stack sx={{ alignItems: "center", py: 6, gap: 1 }}>
              <Typography variant="body2" color="text.secondary">
                Todavía no registraste aportes. Empezá con el primero.
              </Typography>
            </Stack>
          ) : (
            <Stack
              divider={
                <Box sx={{ borderTop: "1px dashed", borderColor: "divider" }} />
              }
            >
              {contributions.map((contribution) => (
                <Stack
                  key={contribution.id}
                  direction="row"
                  sx={{ alignItems: "center", gap: 2, py: 1.75 }}
                >
                  <Box
                    sx={{
                      width: 36,
                      height: 36,
                      borderRadius: "50%",
                      display: "grid",
                      placeItems: "center",
                      color: "success.main",
                      bgcolor: "success.lighter",
                      flexShrink: 0,
                    }}
                  >
                    <Iconify icon={resolveIcon("plus")} width={18} />
                  </Box>
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography variant="subtitle2" noWrap>
                      {contribution.note || "Aporte"}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {formatDateLong(contribution.date)}
                    </Typography>
                  </Box>
                  <Typography
                    variant="subtitle2"
                    sx={{ color: "success.main", flexShrink: 0 }}
                  >
                    +{formatBalance(contribution.amount, goal.currency)}
                  </Typography>
                  <Tooltip title="Revertir aporte">
                    <IconButton
                      size="small"
                      onClick={() => setContributionToDelete(contribution)}
                      sx={{ color: "error.main" }}
                    >
                      <Iconify icon={resolveIcon("delete")} width={18} />
                    </IconButton>
                  </Tooltip>
                </Stack>
              ))}
            </Stack>
          )}
        </CardContent>
      </Card>

      <AddContributionDialog
        open={contributionDialogOpen}
        goal={goal}
        onClose={() => setContributionDialogOpen(false)}
      />

      <ConfirmDeleteDialog
        open={confirmArchive}
        title="Archivar objetivo"
        description={`¿Querés archivar "${goal.name}"? Vas a poder desarchivarlo después. Los aportes quedan intactos.`}
        loading={archiveGoal.isPending}
        onConfirm={handleArchive}
        onClose={() => setConfirmArchive(false)}
      />

      <ConfirmDeleteDialog
        open={!!contributionToDelete}
        title="Revertir aporte"
        description={
          contributionToDelete
            ? `Vas a revertir un aporte de ${formatBalance(
                contributionToDelete.amount,
                goal.currency,
              )}. El monto se descontará del avance del objetivo.`
            : ""
        }
        loading={deleteContribution.isPending}
        onConfirm={handleConfirmDeleteContribution}
        onClose={() => setContributionToDelete(null)}
      />
    </DashboardContent>
  );
}
