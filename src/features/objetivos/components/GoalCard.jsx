import { usePopover } from 'minimal-shared/hooks';

import {
  Box,
  Button,
  Card,
  CardActionArea,
  IconButton,
  LinearProgress,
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
import {
  formatMonthsRemaining,
  getGoalVisualStatus,
  getPercentRounded,
  getStatusColor,
  getStatusLabel,
} from '@/features/objetivos/utils';

/**
 * Card de un objetivo.
 *
 * Layout:
 *   ┌───────────────────────────────────────────┐
 *   │ [icon]  Vacaciones a Cancún         [⋮]   │
 *   │         [En ritmo]                        │
 *   │                                           │
 *   │ Llevás $3.100 de $5.000           62%     │
 *   │ ████████████░░░░░░                        │
 *   │                                           │
 *   │ Faltan $1.900 · 7 meses                   │
 *   │                              [+ Aporte]   │
 *   └───────────────────────────────────────────┘
 *
 * Click en el body (excepto botones) → detalle.
 * El botón "+ Aporte" detiene la propagación para abrir el dialog en
 * vez de navegar.
 *
 * @param {object} props - Props del componente.
 * @param {object} props.goal - Goal del backend (con stats).
 * @param {Function} props.onView - Handler click en la card (ver detalle).
 * @param {Function} props.onEdit - Handler "Editar" en el menú.
 * @param {Function} props.onArchiveToggle - Handler "Archivar/Desarchivar".
 * @param {Function} props.onAddContribution - Handler "+ Aporte".
 * @returns {JSX.Element} Card.
 */
export default function GoalCard({
  goal,
  onView,
  onEdit,
  onArchiveToggle,
  onAddContribution,
}) {
  const menu = usePopover();
  const color = goal.color || '#637381';
  const isArchived = goal.is_archived;
  const isCompleted = goal.is_completed;
  const status = getGoalVisualStatus(goal);
  const percent = getPercentRounded(goal);

  const handleEditFromMenu = () => {
    menu.onClose();
    onEdit();
  };

  const handleArchiveFromMenu = () => {
    menu.onClose();
    onArchiveToggle();
  };

  const handleAddClick = (event) => {
    event.stopPropagation();
    onAddContribution();
  };

  return (
    <Card
      sx={{
        position: 'relative',
        opacity: isArchived ? 0.65 : 1,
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
          {/* Header */}
          <Stack direction="row" sx={{ alignItems: 'center', gap: 1.5 }}>
            <Box
              sx={{
                width: 48,
                height: 48,
                borderRadius: 1.5,
                display: 'grid',
                placeItems: 'center',
                color,
                bgcolor: `${color}1F`,
                flexShrink: 0,
              }}
            >
              <Iconify icon={resolveIcon(goal.icon || 'target')} width={26} />
            </Box>
            <Stack sx={{ flex: 1, minWidth: 0 }}>
              <Typography variant="subtitle1" noWrap>
                {goal.name}
              </Typography>
              <Stack direction="row" sx={{ gap: 0.5, flexWrap: 'wrap', mt: 0.25 }}>
                <Label variant="soft" color={getStatusColor(status)}>
                  {getStatusLabel(status)}
                </Label>
                {isArchived && (
                  <Label variant="soft" color="default">
                    Archivado
                  </Label>
                )}
              </Stack>
            </Stack>
            {/* Reserva visual para el botón flotante del menú */}
            <Box sx={{ width: 36 }} />
          </Stack>

          {/* Progress */}
          <Stack spacing={1}>
            <Stack
              direction="row"
              sx={{ alignItems: 'baseline', justifyContent: 'space-between', gap: 1 }}
            >
              <Typography variant="body2" color="text.secondary">
                Llevás{' '}
                <Box component="span" sx={{ fontWeight: 700, color: 'text.primary' }}>
                  {formatBalance(goal.current_amount, goal.currency)}
                </Box>{' '}
                de {formatBalance(goal.target_amount, goal.currency)}
              </Typography>
              <Typography
                variant="subtitle2"
                sx={{ color: `${getStatusColor(status)}.main`, flexShrink: 0 }}
              >
                {percent}%
              </Typography>
            </Stack>
            <LinearProgress
              variant="determinate"
              value={percent}
              color={getStatusColor(status)}
              sx={{
                height: 8,
                borderRadius: 4,
                bgcolor: (theme) => theme.palette.action.hover,
                '& .MuiLinearProgress-bar': { borderRadius: 4 },
              }}
            />
          </Stack>

          {/* Footer: faltante + tiempo + aporte */}
          <Stack
            direction="row"
            sx={{
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 1,
              flexWrap: 'wrap',
            }}
          >
            <Stack>
              <Typography variant="caption" color="text.secondary">
                {isCompleted
                  ? '¡Objetivo completado!'
                  : `Faltan ${formatBalance(goal.remaining, goal.currency)}`}
              </Typography>
              {goal.target_date && goal.months_remaining !== null && (
                <Typography variant="caption" color="text.disabled">
                  {formatMonthsRemaining(goal.months_remaining)}
                </Typography>
              )}
            </Stack>
            {!isArchived && !isCompleted && (
              <Button
                size="small"
                variant="outlined"
                color="primary"
                onClick={handleAddClick}
                startIcon={<Iconify icon={resolveIcon('plus')} />}
              >
                Aporte
              </Button>
            )}
          </Stack>
        </Stack>
      </CardActionArea>

      {/* Menú flotante */}
      <IconButton
        onClick={(event) => {
          event.stopPropagation();
          menu.onOpen(event);
        }}
        aria-label="Más acciones"
        sx={{ position: 'absolute', top: 16, right: 16 }}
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
            onClick={handleArchiveFromMenu}
            sx={{ color: isArchived ? 'success.main' : 'warning.main' }}
          >
            <Iconify icon={resolveIcon(isArchived ? 'unarchive' : 'archive')} />
            {isArchived ? 'Desarchivar' : 'Archivar'}
          </MenuItem>
        </MenuList>
      </CustomPopover>
    </Card>
  );
}
