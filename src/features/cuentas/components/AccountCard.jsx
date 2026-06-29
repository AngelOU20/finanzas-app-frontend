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

import {
  ACCOUNT_TYPE_LABEL,
} from '@/features/cuentas/constants';
import {
  formatBalance,
  getAccountBalanceLabel,
  getAvailableCredit,
  isCreditAccount,
} from '@/features/cuentas/utils';

/**
 * Tarjeta de una cuenta individual.
 *
 * Layout vertical:
 *   ┌──────────────────────────────────┐
 *   │ [icon grande]      [⋮ menu]      │
 *   │                                  │
 *   │ Cuenta sueldo                    │
 *   │ [chip Bancaria]                  │
 *   │                                  │
 *   │ PEN 127,90              (small)  │
 *   └──────────────────────────────────┘
 *
 * Click en la card (excepto el menú) → ver detalle.
 * Menú con opciones: Editar · Archivar/Desarchivar.
 *
 * @param {object} props - Props del componente.
 * @param {object} props.account - Cuenta del backend.
 * @param {Function} props.onView - Handler al hacer click en la card (ver detalle).
 * @param {Function} props.onEdit - Handler al "Editar" desde el menú.
 * @param {Function} props.onArchiveToggle - Handler al toggle de archivado.
 * @returns {JSX.Element} Card.
 */
export default function AccountCard({ account, onView, onEdit, onArchiveToggle }) {
  const menu = usePopover();
  const isArchived = account.is_archived;
  const color = account.color || '#637381';
  const isCredit = isCreditAccount(account);
  const availableCredit = getAvailableCredit(account);

  const handleArchiveClick = () => {
    menu.onClose();
    onArchiveToggle();
  };

  const handleEditFromMenu = () => {
    menu.onClose();
    onEdit();
  };

  return (
    <Card
      sx={{
        position: 'relative',
        opacity: isArchived ? 0.6 : 1,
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
        <Stack spacing={2.5}>
          <Stack
            direction="row"
            sx={{ alignItems: 'flex-start', justifyContent: 'space-between' }}
          >
            <Box
              sx={{
                width: 56,
                height: 56,
                borderRadius: 1.5,
                display: 'grid',
                placeItems: 'center',
                color,
                bgcolor: `${color}1F`,
                flexShrink: 0,
              }}
            >
              <Iconify icon={resolveIcon(account.icon || 'wallet')} width={32} />
            </Box>

            {/* Slot del menú — se posiciona aparte del CardActionArea
                para que su click no dispare onView. */}
            <Box sx={{ height: 0 }} />
          </Stack>

          <Stack spacing={0.75}>
            <Typography variant="h6" noWrap>
              {account.name}
            </Typography>
            <Stack direction="row" sx={{ gap: 0.75, flexWrap: 'wrap' }}>
              <Label variant="soft" color="default">
                {ACCOUNT_TYPE_LABEL[account.type] ?? account.type}
              </Label>
              {isArchived && (
                <Label variant="soft" color="warning">
                  Archivada
                </Label>
              )}
            </Stack>
          </Stack>

          <Stack>
            <Typography variant="caption" color="text.disabled">
              {getAccountBalanceLabel(account)}
            </Typography>
            <Typography variant="h5" sx={{ lineHeight: 1.2 }}>
              {formatBalance(account.current_balance, account.currency)}
            </Typography>
            {isCredit && (
              <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5 }}>
                Disponible:{' '}
                {availableCredit === null
                  ? '—'
                  : formatBalance(availableCredit, account.currency)}
              </Typography>
            )}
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
          top: 12,
          right: 12,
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
            onClick={handleArchiveClick}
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
