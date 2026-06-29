import { usePopover } from 'minimal-shared/hooks';

import {
  Box,
  Card,
  CardActionArea,
  IconButton,
  MenuItem,
  MenuList,
  Stack,
  Typography,
} from '@mui/material';

import { CustomPopover } from '@/components/custom-popover';
import { Iconify } from '@/components/iconify';
import { Label } from '@/components/label';
import { resolveIcon } from '@/icons/registry';

import { formatBalance } from '@/features/cuentas/utils';
import BudgetProgressBar from '@/features/presupuestos/components/BudgetProgressBar';
import {
  capPercent,
  getDaysRemainingInMonth,
  getStatusColor,
  getStatusLabel,
} from '@/features/presupuestos/utils';

/**
 * Card visual de un presupuesto.
 *
 * Layout:
 *   ┌─────────────────────────────────────────────┐
 *   │ [icon]  Comida                  [chip] [⋮]  │
 *   │                                             │
 *   │ Gastaste $340 de $500            68%        │
 *   │ ████████████░░░░░░                          │
 *   │                                             │
 *   │ Te quedan $160 · 12 días restantes          │
 *   └─────────────────────────────────────────────┘
 *
 * Click en el body → detalle. El menú ⋮ se posiciona aparte para no
 * disparar la navegación.
 *
 * @param {object} props - Props del componente.
 * @param {object} props.budget - Presupuesto del backend (con campos calculados).
 * @param {Function} props.onView - Handler click en la card (ver detalle).
 * @param {Function} props.onEdit - Handler "Editar" en el menú.
 * @param {Function} props.onTogglePause - Handler "Pausar / Reactivar".
 * @param {Function} props.onDelete - Handler "Eliminar".
 * @returns {JSX.Element} Card.
 */
export default function BudgetCard({
  budget,
  onView,
  onEdit,
  onTogglePause,
  onDelete,
}) {
  const menu = usePopover();
  const category = budget.category || {};
  const color = category.color || '#637381';
  const isPaused = !budget.is_active;
  const daysLeft = getDaysRemainingInMonth(budget.period_month);

  const handleEditFromMenu = () => {
    menu.onClose();
    onEdit();
  };

  const handleTogglePauseFromMenu = () => {
    menu.onClose();
    onTogglePause();
  };

  const handleDeleteFromMenu = () => {
    menu.onClose();
    onDelete();
  };

  return (
    <Card
      sx={{
        position: 'relative',
        opacity: isPaused ? 0.65 : 1,
        transition: (theme) =>
          theme.transitions.create(['box-shadow', 'transform'], {
            duration: theme.transitions.duration.shorter,
          }),
        '&:hover': {
          boxShadow: (theme) => theme.customShadows?.z16,
          transform: 'translateY(-2px)',
        },
      }}
    >
      <CardActionArea onClick={onView} sx={{ p: 3, alignItems: 'stretch' }}>
        <Stack spacing={2}>
          {/* Header: icon + name + status chip */}
          <Stack direction="row" sx={{ alignItems: 'center', gap: 1.5 }}>
            <Box
              sx={{
                width: 44,
                height: 44,
                borderRadius: 1.25,
                display: 'grid',
                placeItems: 'center',
                color,
                bgcolor: `${color}1F`,
                flexShrink: 0,
              }}
            >
              <Iconify icon={resolveIcon(category.icon || 'tag')} width={24} />
            </Box>
            <Stack sx={{ flex: 1, minWidth: 0 }}>
              <Typography variant="subtitle1" noWrap>
                {category.name ?? 'Categoría'}
              </Typography>
              <Stack direction="row" sx={{ gap: 0.5, flexWrap: 'wrap', mt: 0.25 }}>
                <Label variant="soft" color={getStatusColor(budget.status)}>
                  {getStatusLabel(budget.status)}
                </Label>
                {isPaused && (
                  <Label variant="soft" color="default">
                    Pausado
                  </Label>
                )}
              </Stack>
            </Stack>
            {/* Espacio reservado para el botón flotante del menú */}
            <Box sx={{ width: 36 }} />
          </Stack>

          {/* Progress: amount text + percent + bar */}
          <Stack spacing={1}>
            <Stack
              direction="row"
              sx={{ alignItems: 'baseline', justifyContent: 'space-between', gap: 1 }}
            >
              <Typography variant="body2" color="text.secondary">
                Gastaste{' '}
                <Box component="span" sx={{ fontWeight: 700, color: 'text.primary' }}>
                  {formatBalance(budget.consumed, budget.currency)}
                </Box>{' '}
                de {formatBalance(budget.amount, budget.currency)}
              </Typography>
              <Typography
                variant="subtitle2"
                sx={{ color: `${getStatusColor(budget.status)}.main`, flexShrink: 0 }}
              >
                {capPercent(budget.percent_used).toFixed(0)}%
              </Typography>
            </Stack>
            <BudgetProgressBar
              percent={budget.percent_used}
              status={budget.status}
              height={8}
            />
          </Stack>

          {/* Footer: remaining + days left */}
          <Stack
            direction="row"
            sx={{ alignItems: 'center', justifyContent: 'space-between', gap: 1 }}
          >
            <Typography variant="caption" color="text.secondary">
              {Number.parseFloat(budget.remaining) >= 0
                ? `Te quedan ${formatBalance(budget.remaining, budget.currency)}`
                : `Excediste por ${formatBalance(
                    Math.abs(Number.parseFloat(budget.remaining)),
                    budget.currency,
                  )}`}
            </Typography>
            <Typography variant="caption" color="text.disabled">
              {daysLeft === 0
                ? 'Mes cerrado'
                : daysLeft === 1
                  ? '1 día restante'
                  : `${daysLeft} días restantes`}
            </Typography>
          </Stack>
        </Stack>
      </CardActionArea>

      {/* Menú flotante fuera del CardActionArea para no disparar onView */}
      <IconButton
        onClick={(event) => {
          event.stopPropagation();
          menu.onOpen(event);
        }}
        aria-label="Más acciones"
        sx={{
          position: 'absolute',
          top: 16,
          right: 16,
        }}
      >
        <Iconify icon="eva:more-vertical-fill" />
      </IconButton>

      <CustomPopover open={menu.open} anchorEl={menu.anchorEl} onClose={menu.onClose}>
        <MenuList>
          <MenuItem onClick={handleEditFromMenu}>
            <Iconify icon={resolveIcon('edit')} />
            Editar
          </MenuItem>
          <MenuItem
            onClick={handleTogglePauseFromMenu}
            sx={{ color: isPaused ? 'success.main' : 'warning.main' }}
          >
            <Iconify
              icon={
                isPaused
                  ? 'solar:play-bold-duotone'
                  : 'solar:pause-bold-duotone'
              }
            />
            {isPaused ? 'Reactivar' : 'Pausar'}
          </MenuItem>
          <MenuItem onClick={handleDeleteFromMenu} sx={{ color: 'error.main' }}>
            <Iconify icon={resolveIcon('delete')} />
            Eliminar
          </MenuItem>
        </MenuList>
      </CustomPopover>
    </Card>
  );
}
