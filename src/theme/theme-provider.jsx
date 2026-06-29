import { useEffect, useMemo } from 'react';
import CssBaseline from '@mui/material/CssBaseline';
import {
  ThemeProvider as ThemeVarsProvider,
  useColorScheme,
} from '@mui/material/styles';

import { useSettingsStore } from '@/stores/settings.store';

import { createTheme } from './create-theme';

/**
 * Sincroniza el `mode` del store con el `colorScheme` activo de MUI.
 * Como `colorSchemes` maneja el cambio vía CSS variables, alternar entre
 * light/dark es instantáneo y no rebuildea el árbol.
 *
 * @returns {null} No renderiza nada.
 */
function ColorSchemeSync() {
  const mode = useSettingsStore((state) => state.mode);
  const { setMode } = useColorScheme();

  useEffect(() => {
    setMode(mode);
  }, [mode, setMode]);

  return null;
}

/**
 * Proveedor del theme MUI.
 * Lee las preferencias visuales desde `useSettingsStore` (Zustand) y
 * reconstruye el theme solo cuando cambian. Gracias al uso de
 * `colorSchemes` + CSS variables, alternar light/dark es una operación
 * de CSS (sin rebuild del árbol de React).
 *
 * @param {object} props - Props del componente.
 * @param {object} [props.themeOverrides] - Overrides extra a fusionar.
 * @param {React.ReactNode} props.children - Subárbol envuelto por el theme.
 * @returns {JSX.Element} ThemeProvider con CssBaseline.
 */
export function ThemeProvider({ themeOverrides, children, ...other }) {
  const mode = useSettingsStore((state) => state.mode);
  const primaryColor = useSettingsStore((state) => state.primaryColor);
  const contrast = useSettingsStore((state) => state.contrast);
  const direction = useSettingsStore((state) => state.direction);
  const fontFamily = useSettingsStore((state) => state.fontFamily);
  const fontSize = useSettingsStore((state) => state.fontSize);

  const theme = useMemo(() => {
    const settingsState = {
      mode,
      primaryColor,
      contrast,
      direction,
      fontFamily,
      fontSize,
    };
    return createTheme({ settingsState, themeOverrides });
  }, [mode, primaryColor, contrast, direction, fontFamily, fontSize, themeOverrides]);

  return (
    <ThemeVarsProvider
      disableTransitionOnChange
      theme={theme}
      defaultMode={mode}
      {...other}
    >
      <CssBaseline />
      <ColorSchemeSync />
      {children}
    </ThemeVarsProvider>
  );
}
