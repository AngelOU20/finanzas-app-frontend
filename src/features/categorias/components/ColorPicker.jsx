import { Box, ButtonBase, FormHelperText, Stack, Typography } from '@mui/material';
import { Controller, useFormContext } from 'react-hook-form';

import { CheckOutlined } from '@/icons';
import { CATEGORY_COLOR_OPTIONS } from '@/features/categorias/constants';

/**
 * Selector visual de color para el formulario de categoría.
 * Muestra una paleta de swatches predefinidos. Integrado con
 * react-hook-form via `Controller`.
 *
 * @param {object} props - Props del componente.
 * @param {string} props.name - Nombre del field RHF (ej. `"color"`).
 * @param {string} [props.label] - Etiqueta visible.
 * @returns {JSX.Element} Grilla de colores.
 */
export default function ColorPicker({ name, label = 'Color' }) {
  const { control } = useFormContext();

  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState: { error } }) => (
        <Stack spacing={1}>
          <Typography variant="caption" color="text.secondary">
            {label}
          </Typography>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
            {CATEGORY_COLOR_OPTIONS.map((color) => {
              const active = field.value === color;
              return (
                <ButtonBase
                  key={color}
                  onClick={() => field.onChange(color)}
                  aria-label={color}
                  aria-pressed={active}
                  sx={{
                    width: 36,
                    height: 36,
                    borderRadius: '50%',
                    bgcolor: color,
                    display: 'grid',
                    placeItems: 'center',
                    color: 'common.white',
                    boxShadow: active ? `0 4px 12px ${color}66` : 'none',
                    border: '2px solid',
                    borderColor: active ? 'background.paper' : 'transparent',
                    outline: active ? `2px solid ${color}` : 'none',
                    transition: 'all 0.15s ease',
                  }}
                >
                  {active && <CheckOutlined sx={{ fontSize: 18 }} />}
                </ButtonBase>
              );
            })}
          </Box>
          {error?.message && <FormHelperText error>{error.message}</FormHelperText>}
        </Stack>
      )}
    />
  );
}
