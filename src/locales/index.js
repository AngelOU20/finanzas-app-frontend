/**
 * Stub de i18n.
 * El proyecto no tiene internacionalización (todo en español). Se
 * exponen wrappers no-op para que los componentes copiados desde
 * Minimals que esperan `useTranslate` y `allLangs` no rompan.
 */

const PASSTHROUGH_LANG = {
  value: 'es',
  label: 'Español',
  countryCode: 'ES',
  systemValue: undefined,
  numberFormat: { code: 'es-AR', currency: 'ARS' },
};

export const allLangs = [PASSTHROUGH_LANG];

/**
 * Hook que imita la firma de `useTranslate` pero devuelve la cadena tal
 * cual. Si en el futuro adoptamos i18n, este es el único lugar a tocar.
 *
 * @returns {object} `{ t, i18n, currentLang, onChangeLang }`.
 */
export function useTranslate() {
  return {
    t: (key) => key,
    i18n: { language: 'es' },
    currentLang: PASSTHROUGH_LANG,
    onChangeLang: () => {},
  };
}

/**
 * Devuelve la configuración local de formato numérico/monetario que
 * usa `@/utils/format-number`. Mientras no haya i18n, devolvemos
 * siempre español/Argentina.
 *
 * @returns {{code: string, currency: string}}
 */
export function formatNumberLocale() {
  return PASSTHROUGH_LANG.numberFormat;
}
