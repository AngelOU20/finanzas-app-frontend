import { Iconify } from '@/components/iconify';

/**
 * Barrel de iconos del proyecto.
 *
 * Cada icono se mapea a un nombre del set Solar de Iconify (mismo set
 * que usa Minimals). Los wrappers conservan la API histórica (`fontSize`,
 * `sx`) para que los callsites existentes no necesiten cambios.
 *
 * Para agregar uno nuevo:
 * 1. Buscar el icono en https://icon-sets.iconify.design/solar/
 * 2. Agregar una entrada en `ICON_MAP` con el nombre `solar:<id>`.
 * 3. Importar como `import { NombreIcono } from '@/icons'`.
 */

const FONT_SIZE_MAP = {
  inherit: '1em',
  small: 20,
  medium: 24,
  large: 28,
};

const ICON_MAP = {
  CheckOutlined: 'eva:checkmark-fill',
  CloseOutlined: 'mingcute:close-line',
  EyeOutlined: 'solar:eye-bold',
  EyeOffOutlined: 'solar:eye-closed-bold',
  HelpOutlined: 'solar:question-circle-outline',
  HomeOutlined: 'solar:home-2-bold-duotone',
  LockOutlined: 'solar:lock-password-outline',
  LogoutOutlined: 'solar:logout-2-outline',
  MoonOutlined: 'solar:moon-bold',
  PersonOutlined: 'solar:user-rounded-bold-duotone',
  SearchOutlined: 'eva:search-fill',
  SettingsOutlined: 'solar:settings-bold-duotone',
  SunOutlined: 'solar:sun-bold',
};

/**
 * Crea un componente icono con API tipo `SvgIcon` pero render Iconify.
 * Acepta `fontSize` (`small|medium|large|inherit|number`) y `sx.fontSize`
 * y los traduce a `width/height` del SVG subyacente.
 *
 * @param {string} iconName - Nombre Iconify (`set:id`).
 * @returns {Function} Componente React.
 */
function createIcon(iconName) {
  function IconComponent({ fontSize, sx, ...other }) {
    const sxObject =
      sx && !Array.isArray(sx) && typeof sx === 'object' ? sx : null;
    const sxFontSize = sxObject?.fontSize;

    const resolvedSize =
      sxFontSize ??
      (fontSize !== undefined
        ? (FONT_SIZE_MAP[fontSize] ?? fontSize)
        : 24);

    return <Iconify icon={iconName} width={resolvedSize} sx={sx} {...other} />;
  }
  IconComponent.displayName = iconName;
  return IconComponent;
}

export const CheckOutlined = createIcon(ICON_MAP.CheckOutlined);
export const CloseOutlined = createIcon(ICON_MAP.CloseOutlined);
export const EyeOutlined = createIcon(ICON_MAP.EyeOutlined);
export const EyeOffOutlined = createIcon(ICON_MAP.EyeOffOutlined);
export const HelpOutlined = createIcon(ICON_MAP.HelpOutlined);
export const HomeOutlined = createIcon(ICON_MAP.HomeOutlined);
export const LockOutlined = createIcon(ICON_MAP.LockOutlined);
export const LogoutOutlined = createIcon(ICON_MAP.LogoutOutlined);
export const MoonOutlined = createIcon(ICON_MAP.MoonOutlined);
export const PersonOutlined = createIcon(ICON_MAP.PersonOutlined);
export const SearchOutlined = createIcon(ICON_MAP.SearchOutlined);
export const SettingsOutlined = createIcon(ICON_MAP.SettingsOutlined);
export const SunOutlined = createIcon(ICON_MAP.SunOutlined);
