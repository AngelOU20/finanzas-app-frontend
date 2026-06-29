import { Controller, useFormContext } from 'react-hook-form';

import TextField from '@mui/material/TextField';
import Autocomplete from '@mui/material/Autocomplete';

// ----------------------------------------------------------------------

/**
 * Wrapper de `<Autocomplete>` integrado con react-hook-form.
 *
 * Soporta los modos típicos:
 * - Single select desde lista (`options=[...]`).
 * - Multiple (`multiple`).
 * - Free-form text (`freeSolo`).
 * - Combinación `multiple + freeSolo` para listas de tags con
 *   sugerencias + valores libres (como el input de tags de Minimals).
 *
 * Notas técnicas (MUI v9):
 * - `params` viene con `slotProps.input` (la antigua `InputProps`) que
 *   contiene el ref del Popper y el endAdornment del chevron. Si lo
 *   pisamos, el dropdown no abre. Por eso mergeamos `params.slotProps`
 *   primero y agregamos nuestros overrides arriba.
 * - El compat con v7 (`params.inputProps`, `params.InputProps`) se
 *   mantiene como fallback.
 *
 * @param {object} props - Props del componente.
 * @param {string} props.name - Nombre del field RHF.
 * @param {string} [props.label] - Etiqueta visible.
 * @param {object} [props.slotProps] - SlotProps para Autocomplete (incluye `textField`).
 * @param {string} [props.helperText] - Texto auxiliar.
 * @param {string} [props.placeholder] - Placeholder del input.
 * @returns {JSX.Element} Autocomplete RHF.
 */
export function RHFAutocomplete({ name, label, slotProps, helperText, placeholder, ...other }) {
  const { control, setValue } = useFormContext();

  const { textField, ...otherSlotProps } = slotProps ?? {};

  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState: { error } }) => (
        <Autocomplete
          {...field}
          // Garantiza array para `multiple` y string vacío para single.
          value={
            field.value ?? (other.multiple ? [] : null)
          }
          id={`${name}-rhf-autocomplete`}
          onChange={(_event, newValue) =>
            setValue(name, newValue, { shouldValidate: true, shouldDirty: true })
          }
          renderInput={(params) => (
            <TextField
              {...params}
              {...textField}
              label={label}
              placeholder={placeholder}
              error={!!error}
              helperText={error?.message ?? helperText}
              slotProps={{
                // Preserva las slotProps que pone Autocomplete en
                // params (incluye ref del Popper + endAdornment del
                // chevron). SIN esto, el dropdown no se abre.
                ...params.slotProps,
                ...textField?.slotProps,
                htmlInput: {
                  ...params.slotProps?.htmlInput,
                  ...params.inputProps, // v7 fallback
                  ...textField?.slotProps?.htmlInput,
                  autoComplete: 'new-password', // disable autofill
                },
              }}
            />
          )}
          slotProps={{
            ...otherSlotProps,
            chip: {
              size: 'small',
              variant: 'soft',
              ...otherSlotProps?.chip,
            },
          }}
          {...other}
        />
      )}
    />
  );
}
