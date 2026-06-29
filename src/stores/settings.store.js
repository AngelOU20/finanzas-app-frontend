import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { STORAGE_KEYS } from '@/config/constants';
import { themeConfig } from '@/theme/theme-config';

export const SETTINGS_DEFAULTS = Object.freeze({
  mode: 'dark',
  primaryColor: 'default',
  contrast: 'default',
  direction: themeConfig.direction,
  fontSize: 16,
  fontFamily: themeConfig.fontFamily.primary,
  navLayout: 'vertical',
  navColor: 'integrate',
  compactLayout: true,
  version: 1,
});

/**
 * Store de preferencias visuales del usuario.
 * Persiste en localStorage todas las dimensiones que consume el theme y
 * el dashboard layout de Minimals (mode, primaryColor, contrast,
 * direction, fontFamily, fontSize, navLayout, navColor, compactLayout).
 *
 * Los componentes leen este estado a través del adapter
 * `useSettingsContext()` (ver `@/components/settings`), que expone la
 * misma API que el `SettingsContext` original de Minimals.
 */
export const useSettingsStore = create(
  persist(
    (set, get) => ({
      ...SETTINGS_DEFAULTS,

      /**
       * Reemplaza el estado completo (merge superficial).
       * @param {object} partial - Campos a actualizar.
       */
      setState: (partial) => set(partial),

      /**
       * Cambia un único campo.
       * @param {string} field - Nombre del campo.
       * @param {*} value - Nuevo valor.
       */
      setField: (field, value) => set({ [field]: value }),

      setMode: (mode) => set({ mode }),
      setPrimaryColor: (primaryColor) => set({ primaryColor }),
      setContrast: (contrast) => set({ contrast }),

      /**
       * Restablece todas las preferencias a sus valores por defecto.
       */
      reset: () => set({ ...SETTINGS_DEFAULTS }),

      /**
       * Indica si hay alguna preferencia distinta del default.
       * @returns {boolean}
       */
      canReset: () => {
        const state = get();
        return Object.entries(SETTINGS_DEFAULTS).some(
          ([key, value]) => state[key] !== value,
        );
      },
    }),
    {
      name: STORAGE_KEYS.SETTINGS,
      version: SETTINGS_DEFAULTS.version,
    },
  ),
);
