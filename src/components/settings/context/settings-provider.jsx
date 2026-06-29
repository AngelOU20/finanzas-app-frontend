import { useCallback, useMemo, useState } from 'react';

import { SettingsContext } from './settings-context';

/**
 * Provider que administra el estado abierto/cerrado del drawer de
 * configuración. Las preferencias persistidas viven en
 * `useSettingsStore` (Zustand); el adapter `useSettingsContext()`
 * unifica ambos.
 *
 * @param {object} props - Props del componente.
 * @param {React.ReactNode} props.children - Subárbol envuelto.
 * @returns {JSX.Element} Provider de contexto.
 */
export function SettingsProvider({ children }) {
  const [openDrawer, setOpenDrawer] = useState(false);

  const onToggleDrawer = useCallback(() => setOpenDrawer((prev) => !prev), []);
  const onCloseDrawer = useCallback(() => setOpenDrawer(false), []);

  const value = useMemo(
    () => ({ openDrawer, onToggleDrawer, onCloseDrawer }),
    [openDrawer, onToggleDrawer, onCloseDrawer],
  );

  return <SettingsContext value={value}>{children}</SettingsContext>;
}
