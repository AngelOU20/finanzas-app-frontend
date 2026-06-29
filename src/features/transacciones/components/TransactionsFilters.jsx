import { useMemo, useState } from 'react';

import {
  Badge,
  Box,
  Button,
  Collapse,
  FormControlLabel,
  IconButton,
  InputAdornment,
  MenuItem,
  Stack,
  Switch,
  TextField,
  Tooltip,
} from '@mui/material';

import { Iconify } from '@/components/iconify';
import { resolveIcon } from '@/icons/registry';

import { useAccounts } from '@/features/cuentas/hooks/useAccounts';
import { useCategories } from '@/features/categorias/hooks/useCategories';

const PERIOD_PRESET = Object.freeze({
  ALL: 'ALL',
  THIS_MONTH: 'THIS_MONTH',
  LAST_MONTH: 'LAST_MONTH',
  THIS_YEAR: 'THIS_YEAR',
  LAST_YEAR: 'LAST_YEAR',
  CUSTOM: 'CUSTOM',
});

const PERIOD_LABEL = Object.freeze({
  [PERIOD_PRESET.ALL]: 'Todo el período',
  [PERIOD_PRESET.THIS_MONTH]: 'Este mes',
  [PERIOD_PRESET.LAST_MONTH]: 'Mes anterior',
  [PERIOD_PRESET.THIS_YEAR]: 'Este año',
  [PERIOD_PRESET.LAST_YEAR]: 'Año anterior',
  [PERIOD_PRESET.CUSTOM]: 'Personalizado',
});

/**
 * Traduce un preset de período al payload que entiende el backend.
 * Aprovecha los atajos `month=YYYY-MM` y `year=YYYY` cuando aplica
 * para no calcular fechas en el frontend.
 *
 * @param {string} preset - Uno de `PERIOD_PRESET`.
 * @returns {object} Patch del filtro a aplicar.
 */
function buildPeriodFilters(preset) {
  const now = new Date();
  const currentMonth = now.getMonth() + 1;
  const currentYear = now.getFullYear();
  const pad = (n) => String(n).padStart(2, '0');

  const reset = {
    month: undefined,
    year: undefined,
    date_from: undefined,
    date_to: undefined,
  };

  switch (preset) {
    case PERIOD_PRESET.THIS_MONTH:
      return { ...reset, month: `${currentYear}-${pad(currentMonth)}` };
    case PERIOD_PRESET.LAST_MONTH: {
      const last = currentMonth === 1 ? 12 : currentMonth - 1;
      const lastYear = currentMonth === 1 ? currentYear - 1 : currentYear;
      return { ...reset, month: `${lastYear}-${pad(last)}` };
    }
    case PERIOD_PRESET.THIS_YEAR:
      return { ...reset, year: String(currentYear) };
    case PERIOD_PRESET.LAST_YEAR:
      return { ...reset, year: String(currentYear - 1) };
    case PERIOD_PRESET.CUSTOM:
      // No tocamos `date_from/date_to`; los maneja el usuario abajo
      return { month: undefined, year: undefined };
    case PERIOD_PRESET.ALL:
    default:
      return reset;
  }
}

/**
 * Cuenta cuántos filtros avanzados están activos (badge del botón).
 *
 * @param {object} filters - Estado actual de filtros.
 * @returns {number} Cantidad.
 */
function countAdvancedFilters(filters) {
  let count = 0;
  if (filters.amount_min) count += 1;
  if (filters.amount_max) count += 1;
  if (filters.tag) count += 1;
  if (filters.include_hidden) count += 1;
  return count;
}

/**
 * Barra de filtros para el listado de transacciones.
 *
 * Layout:
 * - Fila 1: Cuenta · Categoría · Período (preset) · Buscar · [Filtros ⌄] · Limpiar
 * - Fila 2 (si período = Personalizado): Desde · Hasta
 * - Fila 3 (si "Filtros" expandido): Monto min · Monto max · Tag
 *
 * @param {object} props - Props del componente.
 * @param {object} props.filters - Estado actual de filtros.
 * @param {Function} props.onChange - `(partial) => void`.
 * @param {Function} props.onClear - `() => void`.
 * @returns {JSX.Element} Barra de filtros.
 */
export default function TransactionsFilters({ filters, onChange, onClear }) {
  const { data: accounts } = useAccounts({ include_archived: true });
  const { data: categories } = useCategories();

  const [advancedOpen, setAdvancedOpen] = useState(false);

  // Deriva el preset actual desde los filtros (consistencia si el
  // padre rota los filtros desde afuera).
  const currentPreset = useMemo(() => {
    if (filters.month) {
      const now = new Date();
      const currentKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
      if (filters.month === currentKey) return PERIOD_PRESET.THIS_MONTH;
      const lastMonth = now.getMonth() === 0 ? 12 : now.getMonth();
      const lastMonthYear = now.getMonth() === 0 ? now.getFullYear() - 1 : now.getFullYear();
      const lastKey = `${lastMonthYear}-${String(lastMonth).padStart(2, '0')}`;
      if (filters.month === lastKey) return PERIOD_PRESET.LAST_MONTH;
      return PERIOD_PRESET.CUSTOM;
    }
    if (filters.year) {
      const currentYear = String(new Date().getFullYear());
      if (filters.year === currentYear) return PERIOD_PRESET.THIS_YEAR;
      if (filters.year === String(new Date().getFullYear() - 1))
        return PERIOD_PRESET.LAST_YEAR;
      return PERIOD_PRESET.CUSTOM;
    }
    if (filters.date_from || filters.date_to) return PERIOD_PRESET.CUSTOM;
    return PERIOD_PRESET.ALL;
  }, [filters]);

  const handlePeriodChange = (event) => {
    onChange(buildPeriodFilters(event.target.value));
  };

  const hasActiveFilters =
    Boolean(filters.account) ||
    Boolean(filters.category) ||
    Boolean(filters.date_from) ||
    Boolean(filters.date_to) ||
    Boolean(filters.month) ||
    Boolean(filters.year) ||
    Boolean(filters.amount_min) ||
    Boolean(filters.amount_max) ||
    Boolean(filters.tag) ||
    Boolean(filters.search) ||
    Boolean(filters.include_hidden);

  const advancedCount = countAdvancedFilters(filters);
  const showCustomDates = currentPreset === PERIOD_PRESET.CUSTOM;

  return (
    <Stack spacing={2} sx={{ mb: 3 }}>
      <Box
        sx={{
          display: 'grid',
          gap: 2,
          gridTemplateColumns: {
            xs: '1fr',
            sm: 'repeat(2, 1fr)',
            md: 'repeat(4, 1fr) auto auto',
          },
          alignItems: 'center',
        }}
      >
        <TextField
          select
          size="small"
          label="Cuenta"
          value={filters.account ?? ''}
          onChange={(event) =>
            onChange({ account: event.target.value || undefined })
          }
          slotProps={{ inputLabel: { shrink: true } }}
        >
          <MenuItem value="">Todas</MenuItem>
          {(accounts ?? []).map((account) => (
            <MenuItem key={account.id} value={account.id}>
              {account.name}
              {account.is_archived ? ' (archivada)' : ''}
            </MenuItem>
          ))}
        </TextField>

        <TextField
          select
          size="small"
          label="Categoría"
          value={filters.category ?? ''}
          onChange={(event) =>
            onChange({ category: event.target.value || undefined })
          }
          slotProps={{ inputLabel: { shrink: true } }}
        >
          <MenuItem value="">Todas</MenuItem>
          {(categories ?? []).map((category) => (
            <MenuItem key={category.id} value={category.id}>
              {category.name}
            </MenuItem>
          ))}
        </TextField>

        <TextField
          select
          size="small"
          label="Período"
          value={currentPreset}
          onChange={handlePeriodChange}
          slotProps={{ inputLabel: { shrink: true } }}
        >
          {Object.entries(PERIOD_LABEL).map(([value, label]) => (
            <MenuItem key={value} value={value}>
              {label}
            </MenuItem>
          ))}
        </TextField>

        <TextField
          size="small"
          placeholder="Buscar descripción..."
          value={filters.search ?? ''}
          onChange={(event) =>
            onChange({ search: event.target.value || undefined })
          }
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <Iconify icon={resolveIcon('search')} width={20} />
                </InputAdornment>
              ),
            },
          }}
        />

        <Tooltip title={advancedOpen ? 'Ocultar filtros avanzados' : 'Más filtros'}>
          <Badge badgeContent={advancedCount} color="primary">
            <Button
              variant={advancedOpen ? 'contained' : 'outlined'}
              color="inherit"
              size="small"
              onClick={() => setAdvancedOpen((prev) => !prev)}
              startIcon={<Iconify icon={resolveIcon('filter')} width={18} />}
              sx={{ height: 40 }}
            >
              Filtros
            </Button>
          </Badge>
        </Tooltip>

        <Tooltip title="Limpiar filtros">
          <span>
            <IconButton onClick={onClear} disabled={!hasActiveFilters}>
              <Iconify icon="mingcute:close-line" width={20} />
            </IconButton>
          </span>
        </Tooltip>
      </Box>

      {showCustomDates && (
        <Box
          sx={{
            display: 'grid',
            gap: 2,
            gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)' },
            maxWidth: 480,
          }}
        >
          <TextField
            type="date"
            size="small"
            label="Desde"
            value={filters.date_from ?? ''}
            onChange={(event) =>
              onChange({ date_from: event.target.value || undefined })
            }
            slotProps={{ inputLabel: { shrink: true } }}
          />
          <TextField
            type="date"
            size="small"
            label="Hasta"
            value={filters.date_to ?? ''}
            onChange={(event) =>
              onChange({ date_to: event.target.value || undefined })
            }
            slotProps={{ inputLabel: { shrink: true } }}
          />
        </Box>
      )}

      <Collapse in={advancedOpen} unmountOnExit>
        <Stack
          spacing={2}
          sx={{
            p: 2,
            borderRadius: 1.5,
            bgcolor: 'background.neutral',
          }}
        >
          <Box
            sx={{
              display: 'grid',
              gap: 2,
              gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' },
            }}
          >
            <TextField
              type="number"
              size="small"
              label="Monto mínimo"
              value={filters.amount_min ?? ''}
              onChange={(event) =>
                onChange({ amount_min: event.target.value || undefined })
              }
              slotProps={{
                inputLabel: { shrink: true },
                input: {
                  startAdornment: <InputAdornment position="start">$</InputAdornment>,
                },
              }}
            />
            <TextField
              type="number"
              size="small"
              label="Monto máximo"
              value={filters.amount_max ?? ''}
              onChange={(event) =>
                onChange({ amount_max: event.target.value || undefined })
              }
              slotProps={{
                inputLabel: { shrink: true },
                input: {
                  startAdornment: <InputAdornment position="start">$</InputAdornment>,
                },
              }}
            />
            <TextField
              size="small"
              label="Etiqueta"
              placeholder="Ej. trabajo"
              value={filters.tag ?? ''}
              onChange={(event) =>
                onChange({ tag: event.target.value || undefined })
              }
              slotProps={{ inputLabel: { shrink: true } }}
            />
          </Box>

          <FormControlLabel
            control={
              <Switch
                size="small"
                checked={Boolean(filters.include_hidden)}
                onChange={(event) =>
                  onChange({
                    include_hidden: event.target.checked ? true : undefined,
                  })
                }
              />
            }
            label="Incluir transacciones ocultas"
          />
        </Stack>
      </Collapse>
    </Stack>
  );
}
