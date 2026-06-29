import { SETTINGS_DEFAULTS } from '@/stores/settings.store';

/**
 * Re-exporta los defaults del store. El drawer importa
 * `defaultSettings` para mostrar el chip "reset" por sección.
 * Mantenemos un único origen de verdad en `useSettingsStore`.
 */
export const SETTINGS_STORAGE_KEY = 'app-settings';
export const defaultSettings = SETTINGS_DEFAULTS;
