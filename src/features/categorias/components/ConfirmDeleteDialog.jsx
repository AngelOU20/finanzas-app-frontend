import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
} from '@mui/material';

/**
 * Modal de confirmación reutilizable para eliminación de un recurso.
 *
 * @param {object} props - Props del componente.
 * @param {boolean} props.open - Si el modal está abierto.
 * @param {string} props.title - Título del modal.
 * @param {string} props.description - Texto descriptivo.
 * @param {Function} props.onConfirm - Handler al confirmar.
 * @param {Function} props.onClose - Handler al cerrar / cancelar.
 * @param {boolean} [props.loading] - Si la acción está en curso.
 * @returns {JSX.Element} Diálogo.
 */
export default function ConfirmDeleteDialog({
  open,
  title,
  description,
  onConfirm,
  onClose,
  loading,
}) {
  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle>{title}</DialogTitle>
      <DialogContent>
        <DialogContentText>{description}</DialogContentText>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} color="inherit" disabled={loading}>
          Cancelar
        </Button>
        <Button onClick={onConfirm} color="error" variant="contained" loading={loading}>
          Eliminar
        </Button>
      </DialogActions>
    </Dialog>
  );
}
