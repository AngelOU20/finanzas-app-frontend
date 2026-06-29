import { Box, Card, IconButton, Stack, Tooltip, Typography } from '@mui/material';

import { Iconify } from '@/components/iconify';
import { resolveIcon } from '@/icons/registry';

/**
 * Tarjeta de una categoría individual.
 * Muestra icono + nombre, y dos acciones a la derecha (editar / eliminar).
 *
 * @param {object} props - Props del componente.
 * @param {object} props.category - Categoría (`{id, name, icon, color, kind}`).
 * @param {Function} props.onEdit - Handler al hacer click en editar.
 * @param {Function} props.onDelete - Handler al hacer click en eliminar.
 * @returns {JSX.Element} Card.
 */
export default function CategoryCard({ category, onEdit, onDelete }) {
  return (
    <Card sx={{ p: 2 }}>
      <Stack direction="row" sx={{ alignItems: 'center', gap: 2 }}>
        <Box
          sx={{
            width: 48,
            height: 48,
            borderRadius: 1.5,
            display: 'grid',
            placeItems: 'center',
            color: category.color,
            bgcolor: `${category.color}1F`,
            flexShrink: 0,
          }}
        >
          <Iconify icon={resolveIcon(category.icon)} width={28} />
        </Box>

        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography variant="subtitle1" sx={{ lineHeight: 1.3 }} noWrap>
            {category.name}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {category.kind === 'INCOME' ? 'Ingreso' : 'Gasto'}
          </Typography>
        </Box>

        <Stack direction="row" sx={{ gap: 0.5 }}>
          <Tooltip title="Editar">
            <IconButton size="small" onClick={onEdit}>
              <Iconify icon={resolveIcon('edit')} width={20} />
            </IconButton>
          </Tooltip>
          <Tooltip title="Eliminar">
            <IconButton size="small" onClick={onDelete} sx={{ color: 'error.main' }}>
              <Iconify icon={resolveIcon('delete')} width={20} />
            </IconButton>
          </Tooltip>
        </Stack>
      </Stack>
    </Card>
  );
}
