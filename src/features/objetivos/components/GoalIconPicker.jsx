import { Box, ButtonBase, FormHelperText, Stack, Typography } from '@mui/material';
import { Controller, useFormContext } from 'react-hook-form';

import { Iconify } from '@/components/iconify';
import { resolveIcon } from '@/icons/registry';

import { GOAL_ICON_OPTIONS } from '@/features/objetivos/constants';

/**
 * Selector visual de icono para el formulario de objetivo. Mismo
 * patrón que `IconPicker` de categorías pero con `GOAL_ICON_OPTIONS`.
 *
 * @param {object} props - Props del componente.
 * @param {string} props.name - Nombre del field RHF (`"icon"`).
 * @param {string} [props.label] - Etiqueta.
 * @returns {JSX.Element} Grilla.
 */
export default function GoalIconPicker({ name, label = 'Icono' }) {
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
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(48px, 1fr))',
              gap: 1,
            }}
          >
            {GOAL_ICON_OPTIONS.map((iconKey) => {
              const active = field.value === iconKey;
              return (
                <ButtonBase
                  key={iconKey}
                  onClick={() => field.onChange(iconKey)}
                  aria-label={iconKey}
                  aria-pressed={active}
                  sx={{
                    width: 48,
                    height: 48,
                    borderRadius: 1.5,
                    border: '1px solid',
                    borderColor: active ? 'primary.main' : 'divider',
                    bgcolor: active ? 'primary.lighter' : 'transparent',
                    color: active ? 'primary.dark' : 'text.secondary',
                    transition: 'all 0.15s ease',
                    '&:hover': { borderColor: 'primary.main' },
                  }}
                >
                  <Iconify icon={resolveIcon(iconKey)} width={24} />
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
