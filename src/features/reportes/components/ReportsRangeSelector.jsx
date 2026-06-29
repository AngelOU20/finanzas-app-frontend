import dayjs from 'dayjs';

import {
  Box,
  MenuItem,
  Stack,
  TextField,
} from '@mui/material';

import {
  DEFAULT_RANGE_PRESET,
  RANGE_PRESET,
  RANGE_PRESET_LABEL,
} from '@/features/reportes/constants';

/**
 * Selector de rango temporal para los reportes.
 *
 * Una sola fila con:
 *   - Dropdown de preset (Últimos 3m, 6m, 12m, Este año, Año anterior, Personalizado)
 *   - Si preset = CUSTOM: dos date pickers nativos (Desde · Hasta)
 *
 * El padre maneja el estado completo (`preset`, `customFrom`, `customTo`).
 *
 * @param {object} props - Props del componente.
 * @param {string} props.preset - Preset activo (`RANGE_PRESET`).
 * @param {Function} props.onPresetChange - Setter de preset.
 * @param {string} props.customFrom - Fecha desde en modo CUSTOM (`YYYY-MM-DD`).
 * @param {string} props.customTo - Fecha hasta en modo CUSTOM.
 * @param {Function} props.onCustomChange - `({from, to}) => void`.
 * @returns {JSX.Element} Selector.
 */
export default function ReportsRangeSelector({
  preset,
  onPresetChange,
  customFrom,
  customTo,
  onCustomChange,
}) {
  const isCustom = preset === RANGE_PRESET.CUSTOM;

  return (
    <Stack
      direction={{ xs: 'column', sm: 'row' }}
      sx={{ gap: 2, alignItems: { sm: 'center' }, flexWrap: 'wrap' }}
    >
      <TextField
        select
        size="small"
        label="Rango"
        value={preset ?? DEFAULT_RANGE_PRESET}
        onChange={(event) => onPresetChange(event.target.value)}
        sx={{ minWidth: 220 }}
        slotProps={{ inputLabel: { shrink: true } }}
      >
        {Object.entries(RANGE_PRESET_LABEL).map(([value, label]) => (
          <MenuItem key={value} value={value}>
            {label}
          </MenuItem>
        ))}
      </TextField>

      {isCustom && (
        <Box
          sx={{
            display: 'grid',
            gap: 2,
            gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
            minWidth: { sm: 360 },
          }}
        >
          <TextField
            type="date"
            size="small"
            label="Desde"
            value={customFrom ?? ''}
            onChange={(event) =>
              onCustomChange({ from: event.target.value, to: customTo })
            }
            slotProps={{
              inputLabel: { shrink: true },
              htmlInput: { max: customTo || dayjs().format('YYYY-MM-DD') },
            }}
          />
          <TextField
            type="date"
            size="small"
            label="Hasta"
            value={customTo ?? ''}
            onChange={(event) =>
              onCustomChange({ from: customFrom, to: event.target.value })
            }
            slotProps={{
              inputLabel: { shrink: true },
              htmlInput: {
                min: customFrom,
                max: dayjs().format('YYYY-MM-DD'),
              },
            }}
          />
        </Box>
      )}
    </Stack>
  );
}
