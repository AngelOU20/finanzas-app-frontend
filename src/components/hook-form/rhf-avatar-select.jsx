import { useState } from 'react';
import { Controller, useFormContext } from 'react-hook-form';

import { Avatar, Box, ButtonBase, FormHelperText, Stack, Typography } from '@mui/material';

import { AvatarPickerDialog } from '@/components/avatar-picker-dialog';
import { findAvatarById } from '@/config/avatars';
import { PersonOutlined } from '@/icons';

/**
 * Field RHF para seleccionar avatar desde el pack estático local
 * (`public/avatars/avatar-NN.png`). Reemplaza al `Field.UploadAvatar`
 * que esperaba subir archivos — nuestro backend persiste solo el id
 * del avatar (`avatar-01`...`avatar-12`), no la imagen.
 *
 * Al click sobre el círculo abre un `AvatarPickerDialog`; en la
 * selección se actualiza el valor del form.
 *
 * @param {object} props - Props del componente.
 * @param {string} props.name - Nombre del field RHF.
 * @param {string} [props.helperText] - Texto auxiliar bajo el avatar.
 * @returns {JSX.Element} Field.
 */
export function RHFAvatarSelect({ name, helperText }) {
  const { control, setValue } = useFormContext();
  const [open, setOpen] = useState(false);

  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState: { error } }) => {
        const avatar = findAvatarById(field.value);

        return (
          <Stack spacing={2} sx={{ alignItems: 'center' }}>
            <ButtonBase
              onClick={() => setOpen(true)}
              aria-label="Cambiar avatar"
              sx={{
                position: 'relative',
                width: 144,
                height: 144,
                borderRadius: '50%',
                border: (theme) =>
                  `2px dashed ${error ? theme.palette.error.main : theme.palette.divider}`,
                p: 1,
                transition: 'all 0.15s ease',
                '&:hover': {
                  borderColor: 'primary.main',
                  '& .avatar-overlay': { opacity: 1 },
                },
              }}
            >
              <Avatar
                src={avatar?.src}
                sx={{
                  width: '100%',
                  height: '100%',
                  bgcolor: 'background.default',
                  color: 'text.disabled',
                  fontSize: 48,
                }}
              >
                <PersonOutlined sx={{ fontSize: 48 }} />
              </Avatar>

              <Box
                className="avatar-overlay"
                sx={{
                  position: 'absolute',
                  inset: 8,
                  borderRadius: '50%',
                  bgcolor: 'rgba(0, 0, 0, 0.55)',
                  color: 'common.white',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  opacity: avatar ? 0 : 1,
                  transition: 'opacity 0.15s ease',
                }}
              >
                <Typography variant="caption" sx={{ fontWeight: 600 }}>
                  {avatar ? 'Cambiar' : 'Elegir avatar'}
                </Typography>
              </Box>
            </ButtonBase>

            {helperText && !error && (
              <Typography
                variant="caption"
                sx={{ textAlign: 'center', color: 'text.disabled' }}
              >
                {helperText}
              </Typography>
            )}

            {error?.message && (
              <FormHelperText error sx={{ textAlign: 'center' }}>
                {error.message}
              </FormHelperText>
            )}

            <AvatarPickerDialog
              open={open}
              value={field.value}
              onSelect={(avatarId) => {
                setValue(name, avatarId, { shouldDirty: true, shouldValidate: true });
              }}
              onClear={() => {
                setValue(name, '', { shouldDirty: true, shouldValidate: true });
              }}
              onClose={() => setOpen(false)}
            />
          </Stack>
        );
      }}
    />
  );
}
