import { useId } from 'react';
import { Icon } from '@iconify/react';
import { mergeClasses } from 'minimal-shared/utils';

import { styled } from '@mui/material/styles';

import { iconifyClasses } from './classes';
import { registerIcons } from './register-icons';

// ----------------------------------------------------------------------

/**
 * Wrapper sobre `<Icon>` de @iconify/react.
 * Los iconos no registrados en `icon-sets.js` se cargan on-demand
 * desde la API pública de Iconify (con cache del browser). El warning
 * original de Minimals se eliminó porque sumaba ruido en consola sin
 * acción concreta a tomar — los iconos del proyecto se cargan online
 * de forma intencional.
 */
export function Iconify({ className, icon, width = 20, height, sx, ...other }) {
  const uniqueId = useId();

  registerIcons();

  return (
    <IconRoot
      ssr
      id={uniqueId}
      icon={icon}
      className={mergeClasses([iconifyClasses.root, className])}
      sx={[
        {
          width,
          flexShrink: 0,
          height: height ?? width,
          display: 'inline-flex',
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
      {...other}
    />
  );
}

// ----------------------------------------------------------------------

const IconRoot = styled(Icon)``;
