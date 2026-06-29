import { mergeClasses } from 'minimal-shared/utils';

import Link from '@mui/material/Link';
import { styled, useTheme } from '@mui/material/styles';

import { RouterLink } from '@/routes/components';

import { logoClasses } from './classes';

/**
 * Logo de Finanzas.
 *
 * Diseño minimalista: squircle sólido en `primary.main` con una "F"
 * blanca centrada en negrita. Sin gradientes ni elementos extra —
 * una sola forma + una sola letra.
 *
 * Al cambiar el preset desde el SettingsDrawer, el squircle cambia
 * de color automáticamente (usa `primary.main` del theme).
 *
 * @param {object} props - Props del componente.
 * @param {object} [props.sx] - Estilos sx adicionales.
 * @param {boolean} [props.disabled] - Deshabilita el click del link.
 * @param {string} [props.className] - Clases extra.
 * @param {string} [props.href='/'] - URL destino.
 * @param {boolean} [props.isSingle=true] - Solo isotipo o isotipo+texto.
 * @returns {JSX.Element} Logo.
 */
export function Logo({ sx, disabled, className, href = '/', isSingle = true, ...other }) {
  const theme = useTheme();

  const TEXT_PRIMARY = theme.vars.palette.text.primary;
  const PRIMARY_MAIN = theme.vars.palette.primary.main;

  const renderMark = () => (
    <>
      <rect x="2" y="2" width="60" height="60" rx="16" fill={PRIMARY_MAIN} />
      <text
        x="32"
        y="44"
        textAnchor="middle"
        fontFamily="'Public Sans Variable', sans-serif"
        fontWeight="800"
        fontSize="40"
        letterSpacing="-1"
        fill="#FFFFFF"
      >
        F
      </text>
    </>
  );

  const singleLogo = (
    <svg width="100%" height="100%" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      {renderMark()}
    </svg>
  );

  const fullLogo = (
    <svg width="100%" height="100%" viewBox="0 0 220 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      {renderMark()}
      <text
        x="78"
        y="42"
        fontFamily="'Public Sans Variable', sans-serif"
        fontWeight="700"
        fontSize="26"
        letterSpacing="-0.5"
        fill={TEXT_PRIMARY}
      >
        Finanzas
      </text>
    </svg>
  );

  return (
    <LogoRoot
      component={RouterLink}
      href={href}
      aria-label="Finanzas - Inicio"
      underline="none"
      className={mergeClasses([logoClasses.root, className])}
      sx={[
        {
          width: 40,
          height: 40,
          ...(!isSingle && { width: 140, height: 40 }),
          ...(disabled && { pointerEvents: 'none' }),
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
      {...other}
    >
      {isSingle ? singleLogo : fullLogo}
    </LogoRoot>
  );
}

const LogoRoot = styled(Link)(() => ({
  flexShrink: 0,
  color: 'transparent',
  display: 'inline-flex',
  verticalAlign: 'middle',
}));
