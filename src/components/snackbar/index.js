/**
 * Stub de notificaciones globales.
 * Mantiene la API de `toast.success/error/warning/info` esperada por
 * componentes copiados de Minimals. Por ahora solo hace `console`.
 *
 * Si más adelante adoptamos `react-hot-toast` o `notistack`, este es el
 * único archivo a tocar.
 */
const log = (level) => (message) => {
  // eslint-disable-next-line no-console
  console[level === 'error' ? 'error' : 'info'](`[toast/${level}]`, message);
};

export const toast = {
  success: log('success'),
  error: log('error'),
  warning: log('warning'),
  info: log('info'),
  message: log('info'),
  loading: log('info'),
  dismiss: () => {},
};
