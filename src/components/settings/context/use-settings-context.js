import { use } from 'react';
import { useShallow } from 'zustand/react/shallow';

import { useSettingsStore, SETTINGS_DEFAULTS } from '@/stores/settings.store';

import { SettingsContext } from './settings-context';

const STATE_FIELDS = Object.keys(SETTINGS_DEFAULTS).filter((key) => key !== 'version');

/**
 * Adapter que expone la API de `useSettingsContext` original de
 * Minimals leyendo el estado persistido desde Zustand
 * (`useSettingsStore`) y el estado de drawer desde el `SettingsContext`.
 *
 * Devuelve:
 * - `state`: objeto con todas las preferencias persistidas.
 * - `setState(partial)`: merge superficial.
 * - `setField(field, value)`: cambio de un solo campo.
 * - `onReset()`: vuelve a defaults.
 * - `canReset`: boolean indicando si hay diferencias respecto al default.
 * - `openDrawer`, `onToggleDrawer`, `onCloseDrawer`: estado del drawer.
 *
 * @returns {object} API de configuración unificada.
 */
export function useSettingsContext() {
  const drawer = use(SettingsContext);

  if (!drawer) {
    throw new Error('useSettingsContext debe usarse dentro de <SettingsProvider>');
  }

  const state = useSettingsStore(
    useShallow((store) =>
      STATE_FIELDS.reduce((acc, key) => {
        acc[key] = store[key];
        return acc;
      }, {}),
    ),
  );

  const setState = useSettingsStore((store) => store.setState);
  const setField = useSettingsStore((store) => store.setField);
  const onReset = useSettingsStore((store) => store.reset);
  const canReset = useSettingsStore((store) => store.canReset());

  return {
    state,
    setState,
    setField,
    onReset,
    canReset,
    ...drawer,
  };
}
