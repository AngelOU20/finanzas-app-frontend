import {
  Avatar,
  Box,
  ButtonBase,
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  Stack,
  Typography,
} from "@mui/material";

import { AVATAR_OPTIONS } from "@/config/avatars";
import { CheckOutlined, CloseOutlined, PersonOutlined } from "@/icons";

const SLOT_SIZE = 80;

/**
 * Item individual del grid de avatares.
 *
 * @param {object} props - Props del componente.
 * @param {object} props.avatar - `{ id, src }` del catálogo.
 * @param {boolean} props.active - Si está seleccionado actualmente.
 * @param {Function} props.onClick - Handler al click.
 * @returns {JSX.Element} Botón circular.
 */
function AvatarOption({ avatar, active, onClick }) {
  return (
    <ButtonBase
      onClick={onClick}
      aria-label={`Seleccionar ${avatar.id}`}
      sx={{
        position: "relative",
        width: SLOT_SIZE + 8,
        height: SLOT_SIZE + 8,
        borderRadius: "50%",
        padding: "4px",
        border: "2px solid",
        borderColor: active ? "primary.main" : "transparent",
        transition: "all 0.15s ease",
        "&:hover": { borderColor: active ? "primary.main" : "primary.light" },
      }}
    >
      <Avatar
        src={avatar.src}
        sx={{
          width: SLOT_SIZE,
          height: SLOT_SIZE,
          bgcolor: "background.default",
          color: "text.disabled",
        }}
      >
        <PersonOutlined />
      </Avatar>
      {active && (
        <Box
          sx={{
            position: "absolute",
            bottom: 4,
            right: 4,
            width: 24,
            height: 24,
            borderRadius: "50%",
            bgcolor: "primary.main",
            color: "primary.contrastText",
            display: "grid",
            placeItems: "center",
            border: "2px solid",
            borderColor: "background.paper",
          }}
        >
          <CheckOutlined sx={{ fontSize: 16 }} />
        </Box>
      )}
    </ButtonBase>
  );
}

/**
 * Modal con la grilla de los 12 avatares disponibles (servidos
 * estáticos desde `public/avatars/`). Al elegir uno, dispara
 * `onSelect(avatarId)` y se cierra automáticamente.
 *
 * El backend persiste el `avatar` como string `avatar-NN`.
 *
 * @param {object} props - Props del componente.
 * @param {boolean} props.open - Si el dialog está abierto.
 * @param {string|null} props.value - Avatar seleccionado actual.
 * @param {Function} props.onSelect - `(avatarId) => void` al elegir.
 * @param {Function} props.onClear - `() => void` para quitar el avatar.
 * @param {Function} props.onClose - `() => void` al cerrar el dialog.
 * @returns {JSX.Element} Dialog.
 */
export default function AvatarPickerDialog({
  open,
  value,
  onSelect,
  onClear,
  onClose,
}) {
  const handleSelect = (avatarId) => {
    onSelect(avatarId);
    onClose();
  };

  const handleClear = () => {
    if (onClear) onClear();
    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        Elige tu avatar
        <IconButton onClick={onClose} aria-label="Cerrar">
          <CloseOutlined />
        </IconButton>
      </DialogTitle>
      <DialogContent>
        <Stack spacing={2}>
          <Typography variant="body2" color="text.secondary">
            Tu selección se guarda con el resto del perfil cuando hagas click en
            "Guardar cambios".
          </Typography>

          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "repeat(3, 1fr)",
                sm: "repeat(5, 1fr)",
                md: "repeat(5, 1fr)",
              },
              gap: 1.5,
              justifyItems: "center",
              py: 1,
            }}
          >
            {AVATAR_OPTIONS.map((avatar) => (
              <AvatarOption
                key={avatar.id}
                avatar={avatar}
                active={value === avatar.id}
                onClick={() => handleSelect(avatar.id)}
              />
            ))}
          </Box>

          {value && (
            <Stack direction="row" sx={{ justifyContent: "flex-end" }}>
              <ButtonBase
                onClick={handleClear}
                sx={{
                  px: 2,
                  py: 1,
                  my: 2,
                  borderRadius: 1,
                  color: "text.secondary",
                  "&:hover": { bgcolor: "action.hover" },
                }}
              >
                <Typography variant="body2">Quitar avatar</Typography>
              </ButtonBase>
            </Stack>
          )}
        </Stack>
      </DialogContent>
    </Dialog>
  );
}
