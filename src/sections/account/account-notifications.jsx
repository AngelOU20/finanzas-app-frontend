import { useForm, Controller } from 'react-hook-form';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Grid from '@mui/material/Grid';
import Switch from '@mui/material/Switch';
import Button from '@mui/material/Button';
import ListItemText from '@mui/material/ListItemText';
import FormControlLabel from '@mui/material/FormControlLabel';

import { toast } from '@/components/snackbar';
import { Form } from '@/components/hook-form';

// ----------------------------------------------------------------------

/**
 * Catálogo de preferencias de notificación. Los `id` son los nombres
 * con que el backend espera serializarlas (snake_case). Se persiste
 * el array de ids seleccionados.
 *
 * MOCK por ahora — cuando exista
 * `GET/PATCH /users/me/notification-preferences/` en el backend, el
 * `defaultValues.selected` debe llenarse con la respuesta de la query,
 * y el `onSubmit` debe disparar la mutación.
 */
const NOTIFICATIONS = [
  {
    subheader: 'Actividad financiera',
    caption: 'Alertas sobre tu actividad diaria de finanzas.',
    items: [
      { id: 'budget_exceeded', label: 'Avisame cuando supere el presupuesto de una categoría' },
      { id: 'big_transaction', label: 'Avisame ante transacciones grandes' },
      { id: 'low_balance', label: 'Avisame cuando una cuenta tenga saldo bajo' },
    ],
  },
  {
    subheader: 'Resúmenes',
    caption: 'Reportes periódicos por correo.',
    items: [
      { id: 'monthly_summary', label: 'Enviame el resumen mensual' },
      { id: 'weekly_digest', label: 'Enviame el resumen semanal' },
      { id: 'goals_progress', label: 'Avisame del progreso de mis objetivos' },
    ],
  },
];

// ----------------------------------------------------------------------

/**
 * Formulario de preferencias de notificación.
 * Dos secciones (Actividad financiera / Resúmenes) con switches por
 * item. La selección viaja como array de ids al backend.
 *
 * @param {object} props - Props del componente.
 * @returns {JSX.Element} Card con los switches.
 */
export function AccountNotifications({ sx, ...other }) {
  const methods = useForm({
    defaultValues: { selected: ['budget_exceeded', 'monthly_summary'] },
  });

  const {
    watch,
    control,
    handleSubmit,
    formState: { isSubmitting },
  } = methods;

  const values = watch();

  const onSubmit = handleSubmit(async (data) => {
    try {
      await new Promise((resolve) => setTimeout(resolve, 500));
      toast.success('Preferencias actualizadas.');
      console.info('DATA', data);
    } catch (error) {
      console.error(error);
    }
  });

  const getSelected = (selectedItems, item) =>
    selectedItems.includes(item)
      ? selectedItems.filter((value) => value !== item)
      : [...selectedItems, item];

  return (
    <Form methods={methods} onSubmit={onSubmit}>
      <Card
        sx={[
          {
            p: 3,
            gap: 3,
            display: 'flex',
            flexDirection: 'column',
          },
          ...(Array.isArray(sx) ? sx : [sx]),
        ]}
        {...other}
      >
        {NOTIFICATIONS.map((notification) => (
          <Grid key={notification.subheader} container spacing={3}>
            <Grid size={{ xs: 12, md: 4 }}>
              <ListItemText
                primary={notification.subheader}
                secondary={notification.caption}
                slotProps={{
                  primary: { sx: { typography: 'h6' } },
                  secondary: { sx: { mt: 0.5 } },
                }}
              />
            </Grid>

            <Grid size={{ xs: 12, md: 8 }}>
              <Box
                sx={{
                  p: 3,
                  gap: 1,
                  borderRadius: 2,
                  display: 'flex',
                  flexDirection: 'column',
                  bgcolor: 'background.neutral',
                }}
              >
                <Controller
                  name="selected"
                  control={control}
                  render={({ field }) => (
                    <>
                      {notification.items.map((item) => (
                        <FormControlLabel
                          key={item.id}
                          label={item.label}
                          labelPlacement="start"
                          control={
                            <Switch
                              checked={field.value.includes(item.id)}
                              onChange={() =>
                                field.onChange(getSelected(values.selected, item.id))
                              }
                              slotProps={{
                                input: {
                                  id: `${item.label}-switch`,
                                  'aria-label': `${item.label} switch`,
                                },
                              }}
                            />
                          }
                          sx={{ m: 0, width: 1, justifyContent: 'space-between' }}
                        />
                      ))}
                    </>
                  )}
                />
              </Box>
            </Grid>
          </Grid>
        ))}

        <Button type="submit" variant="contained" loading={isSubmitting} sx={{ ml: 'auto' }}>
          Guardar cambios
        </Button>
      </Card>
    </Form>
  );
}
