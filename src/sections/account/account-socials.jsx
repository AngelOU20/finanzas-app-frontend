import { useForm } from 'react-hook-form';

import Card from '@mui/material/Card';
import Button from '@mui/material/Button';
import InputAdornment from '@mui/material/InputAdornment';

import { toast } from '@/components/snackbar';
import { Iconify } from '@/components/iconify';
import { Form, Field } from '@/components/hook-form';

// ----------------------------------------------------------------------

/**
 * Etiquetas en español de cada red social. Las keys deben coincidir
 * con los nombres de campo (también usados como sufijo del ícono del
 * set `socials` de Iconify).
 */
const SOCIAL_LABELS = {
  facebook: 'Facebook',
  instagram: 'Instagram',
  linkedin: 'LinkedIn',
  twitter: 'Twitter',
};

// ----------------------------------------------------------------------

/**
 * Formulario de redes sociales del perfil.
 *
 * MOCK — cuando exista `PATCH /users/me/social-links/` en el backend,
 * cablear el `onSubmit` a la mutación correspondiente.
 *
 * @param {object} props - Props del componente.
 * @param {object} props.socialLinks - Estado inicial `{ facebook, instagram, linkedin, twitter }`.
 * @returns {JSX.Element} Card con los inputs.
 */
export function AccountSocials({ socialLinks }) {
  const defaultValues = {
    facebook: '',
    instagram: '',
    linkedin: '',
    twitter: '',
  };

  const methods = useForm({
    defaultValues,
    values: socialLinks,
  });

  const {
    handleSubmit,
    formState: { isSubmitting },
  } = methods;

  const onSubmit = handleSubmit(async (data) => {
    try {
      await new Promise((resolve) => setTimeout(resolve, 500));
      toast.success('Redes sociales actualizadas.');
      console.info('DATA', data);
    } catch (error) {
      console.error(error);
    }
  });

  return (
    <Form methods={methods} onSubmit={onSubmit}>
      <Card
        sx={{
          p: 3,
          gap: 3,
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {Object.keys(socialLinks).map((social) => (
          <Field.Text
            key={social}
            name={social}
            label={SOCIAL_LABELS[social] ?? social}
            placeholder={`URL de tu perfil de ${SOCIAL_LABELS[social] ?? social}`}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    {social === 'twitter' && <Iconify width={24} icon="socials:twitter" />}
                    {social === 'facebook' && <Iconify width={24} icon="socials:facebook" />}
                    {social === 'instagram' && <Iconify width={24} icon="socials:instagram" />}
                    {social === 'linkedin' && <Iconify width={24} icon="socials:linkedin" />}
                  </InputAdornment>
                ),
              },
            }}
          />
        ))}

        <Button type="submit" variant="contained" loading={isSubmitting} sx={{ ml: 'auto' }}>
          Guardar cambios
        </Button>
      </Card>
    </Form>
  );
}
