import { useState } from "react";
import { useNavigate } from "react-router";
import { usePopover } from "minimal-shared/hooks";

import {
  Box,
  Chip,
  IconButton,
  MenuItem,
  MenuList,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableRow,
  Tooltip,
  Typography,
} from "@mui/material";

import { CustomPopover } from "@/components/custom-popover";
import { Iconify } from "@/components/iconify";
import { Label } from "@/components/label";
import { Scrollbar } from "@/components/scrollbar";
import { toast } from "@/components/snackbar";
import {
  TableHeadCustom,
  TableNoData,
  TablePaginationCustom,
} from "@/components/table";
import { resolveIcon } from "@/icons/registry";

import ConfirmDeleteDialog from "@/features/categorias/components/ConfirmDeleteDialog";
import { useDeleteTransaction } from "@/features/transacciones/hooks/useDeleteTransaction";
import { useUpdateTransaction } from "@/features/transacciones/hooks/useUpdateTransaction";
import {
  TRANSACTION_KIND,
  TRANSACTION_KIND_COLOR,
  TRANSACTION_KIND_LABEL,
} from "@/features/transacciones/constants";
import {
  formatAmount,
  getKindAmountColor,
  getKindSign,
} from "@/features/transacciones/utils";

const HEAD = [
  { id: "date", label: "Fecha", width: 120 },
  { id: "description", label: "Descripción" },
  { id: "category", label: "Categoría / Destino" },
  { id: "account", label: "Cuenta" },
  { id: "tags", label: "Etiquetas", width: 180 },
  { id: "kind", label: "Tipo", width: 110, align: "center" },
  { id: "amount", label: "Monto", width: 140, align: "right" },
  { id: "actions", label: "", width: 60, align: "right" },
];

/**
 * Formatea una fecha ISO `YYYY-MM-DD` al locale `es-AR`.
 *
 * @param {string} isoDate - Fecha ISO.
 * @returns {string} Fecha formateada (ej. "16 may 2026").
 */
const formatDate = (isoDate) => {
  if (!isoDate) return "";
  const date = new Date(`${isoDate}T00:00:00`);
  return date.toLocaleDateString("es-AR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

/**
 * Una fila de la tabla con su menú de acciones (editar / ocultar / eliminar).
 *
 * @param {object} props - Props del componente.
 * @param {object} props.transaction - Transacción del backend.
 * @param {Function} props.onEdit - Handler editar.
 * @param {Function} props.onToggleHidden - Handler para alternar `is_hidden`.
 * @param {Function} props.onDelete - Handler eliminar.
 * @returns {JSX.Element} Row.
 */
function TransactionRow({ transaction, onEdit, onToggleHidden, onDelete }) {
  const menu = usePopover();
  const tx = transaction;

  const isTransfer = tx.kind === TRANSACTION_KIND.TRANSFER;
  const isHidden = Boolean(tx.is_hidden);
  const sign = getKindSign(tx.kind);
  const amountColor = getKindAmountColor(tx.kind);
  const accountColor = tx.account?.color || "#637381";
  const categoryColor = tx.category?.color || "#637381";

  return (
    <TableRow hover sx={{ opacity: isHidden ? 0.6 : 1 }}>
      <TableCell>
        <Typography variant="body2">{formatDate(tx.date)}</Typography>
      </TableCell>

      <TableCell>
        <Stack direction="row" sx={{ alignItems: "center", gap: 0.75 }}>
          {isHidden && (
            <Tooltip title="Oculta del listado principal">
              <Box
                component="span"
                sx={{
                  display: "inline-flex",
                  color: "text.disabled",
                  flexShrink: 0,
                }}
              >
                <Iconify icon="eva:eye-off-outline" width={16} />
              </Box>
            </Tooltip>
          )}
          <Typography variant="body2" noWrap>
            {tx.description || (isTransfer ? "Transferencia interna" : "—")}
          </Typography>
        </Stack>
      </TableCell>

      <TableCell>
        {isTransfer ? (
          <Stack direction="row" sx={{ alignItems: "center", gap: 1 }}>
            <Iconify
              icon={resolveIcon("archive")}
              width={18}
              sx={{ color: "info.main" }}
            />
            <Typography variant="body2" noWrap>
              → {tx.to_account?.name ?? "—"}
            </Typography>
          </Stack>
        ) : tx.category ? (
          <Stack direction="row" sx={{ alignItems: "center", gap: 1 }}>
            <Box
              sx={{
                width: 28,
                height: 28,
                borderRadius: 1,
                display: "grid",
                placeItems: "center",
                color: categoryColor,
                bgcolor: `${categoryColor}1F`,
                flexShrink: 0,
              }}
            >
              <Iconify icon={resolveIcon(tx.category.icon)} width={16} />
            </Box>
            <Typography variant="body2" noWrap>
              {tx.category.name}
            </Typography>
          </Stack>
        ) : (
          "—"
        )}
      </TableCell>

      <TableCell>
        <Stack direction="row" sx={{ alignItems: "center", gap: 1 }}>
          <Box
            sx={{
              width: 28,
              height: 28,
              borderRadius: 1,
              display: "grid",
              placeItems: "center",
              color: accountColor,
              bgcolor: `${accountColor}1F`,
              flexShrink: 0,
            }}
          >
            <Iconify
              icon={resolveIcon(tx.account?.icon || "wallet")}
              width={16}
            />
          </Box>
          <Typography variant="body2" noWrap>
            {tx.account?.name ?? "—"}
          </Typography>
        </Stack>
      </TableCell>

      <TableCell>
        {tx.tags?.length > 0 ? (
          <Stack direction="row" sx={{ gap: 0.5, flexWrap: "wrap" }}>
            {tx.tags.slice(0, 2).map((tag) => (
              <Chip key={tag} label={tag} size="small" variant="soft" />
            ))}
            {tx.tags.length > 2 && (
              <Chip
                label={`+${tx.tags.length - 2}`}
                size="small"
                variant="soft"
              />
            )}
          </Stack>
        ) : (
          <Typography variant="caption" color="text.disabled">
            —
          </Typography>
        )}
      </TableCell>

      <TableCell align="center">
        <Label variant="soft" color={TRANSACTION_KIND_COLOR[tx.kind]}>
          {TRANSACTION_KIND_LABEL[tx.kind]}
        </Label>
      </TableCell>

      <TableCell align="right" sx={{ whiteSpace: "nowrap", minWidth: 120 }}>
        <Typography
          variant="subtitle2"
          component="span"
          sx={{
            color: amountColor,
            whiteSpace: "nowrap",
            display: "inline-block",
          }}
        >
          {`${sign}\u00A0${formatAmount(tx.amount, tx.account?.currency)}`}
        </Typography>
      </TableCell>

      <TableCell align="right">
        <IconButton onClick={menu.onOpen} aria-label="Más acciones">
          <Iconify icon="eva:more-vertical-fill" />
        </IconButton>
        <CustomPopover
          open={menu.open}
          anchorEl={menu.anchorEl}
          onClose={menu.onClose}
        >
          <MenuList>
            <MenuItem
              onClick={() => {
                menu.onClose();
                onEdit();
              }}
            >
              <Iconify icon={resolveIcon("edit")} />
              Editar
            </MenuItem>
            <MenuItem
              onClick={() => {
                menu.onClose();
                onToggleHidden();
              }}
            >
              <Iconify
                icon={isHidden ? "eva:eye-outline" : "eva:eye-off-outline"}
              />
              {isHidden ? "Mostrar en listado" : "Ocultar del listado"}
            </MenuItem>
            <MenuItem
              onClick={() => {
                menu.onClose();
                onDelete();
              }}
              sx={{ color: "error.main" }}
            >
              <Iconify icon={resolveIcon("delete")} />
              Eliminar
            </MenuItem>
          </MenuList>
        </CustomPopover>
      </TableCell>
    </TableRow>
  );
}

/**
 * Tabla de transacciones con paginación cliente-side.
 *
 * @param {object} props - Props del componente.
 * @param {Array} props.transactions - Lista de transacciones.
 * @returns {JSX.Element} Tabla.
 */
export default function TransactionsTable({ transactions }) {
  const navigate = useNavigate();
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [toDelete, setToDelete] = useState(null);

  const deleteTransaction = useDeleteTransaction();
  const updateTransaction = useUpdateTransaction();

  const handleChangePage = (_event, newPage) => setPage(newPage);
  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleConfirmDelete = () => {
    if (!toDelete) return;
    deleteTransaction.mutate(toDelete.id, {
      onSettled: () => setToDelete(null),
    });
  };

  const handleToggleHidden = (transaction) => {
    const willHide = !transaction.is_hidden;
    updateTransaction.mutate(
      { id: transaction.id, payload: { is_hidden: willHide } },
      {
        onSuccess: () =>
          toast.success(
            willHide
              ? "Transacción oculta del listado."
              : "Transacción visible nuevamente.",
          ),
        onError: () => toast.error("No se pudo actualizar la transacción."),
      },
    );
  };

  const paginated = transactions.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage,
  );
  const isEmpty = transactions.length === 0;

  return (
    <>
      <TableContainer sx={{ position: "relative" }}>
        <Scrollbar>
          <Table sx={{ minWidth: 900 }}>
            <TableHeadCustom headCells={HEAD} />

            <TableBody>
              {paginated.map((tx) => (
                <TransactionRow
                  key={tx.id}
                  transaction={tx}
                  onEdit={() => navigate(`/transacciones/${tx.id}/editar`)}
                  onToggleHidden={() => handleToggleHidden(tx)}
                  onDelete={() => setToDelete(tx)}
                />
              ))}

              <TableNoData notFound={isEmpty} />
            </TableBody>
          </Table>
        </Scrollbar>
      </TableContainer>

      <TablePaginationCustom
        page={page}
        count={transactions.length}
        rowsPerPage={rowsPerPage}
        onPageChange={handleChangePage}
        onRowsPerPageChange={handleChangeRowsPerPage}
      />

      <ConfirmDeleteDialog
        open={Boolean(toDelete)}
        title="Eliminar transacción"
        description={
          toDelete
            ? `¿Seguro que querés eliminar esta ${TRANSACTION_KIND_LABEL[toDelete.kind].toLowerCase()}? El saldo de las cuentas se ajustará automáticamente.`
            : ""
        }
        loading={deleteTransaction.isPending}
        onConfirm={handleConfirmDelete}
        onClose={() => setToDelete(null)}
      />
    </>
  );
}
