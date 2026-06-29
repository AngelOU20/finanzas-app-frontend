/**
 * Registry que traduce nombres lógicos de iconos (strings que envía el
 * backend) al identificador real de Iconify.
 *
 * Contrato con el backend:
 * - El backend envía `icon: 'wallet'` (nombre lógico, agnóstico a librería).
 * - El frontend resuelve a `solar:wallet-2-bold-duotone` vía este registry.
 * - Si el backend manda un key desconocido, se usa `FALLBACK_ICON`.
 *
 * Para agregar un icono nuevo:
 * 1. Buscarlo en https://icon-sets.iconify.design/solar/
 * 2. Agregar una entrada `'<key-logico>': 'solar:<id>'` aquí.
 * 3. Comunicarle el key al backend para que lo use en su payload.
 */

const FALLBACK_ICON = 'solar:menu-dots-bold-duotone';

export const ICON_REGISTRY = Object.freeze({
  // Navegación principal
  home: 'solar:home-2-bold-duotone',
  user: 'solar:user-rounded-bold-duotone',
  settings: 'solar:settings-bold-duotone',

  // Finanzas
  wallet: 'solar:wallet-2-bold-duotone',
  'money-bag': 'solar:money-bag-bold-duotone',
  tag: 'solar:tag-horizontal-bold-duotone',
  chart: 'solar:chart-2-bold-duotone',
  'chart-square': 'solar:chart-square-bold-duotone',
  target: 'solar:target-bold-duotone',
  coin: 'solar:dollar-minimalistic-bold-duotone',
  card: 'solar:card-bold-duotone',
  bank: 'solar:buildings-2-bold-duotone',
  cash: 'solar:wallet-money-bold-duotone',
  'credit-card': 'solar:card-2-bold-duotone',
  'piggy-bank': 'solar:safe-2-bold-duotone',
  'arrow-up': 'solar:arrow-up-bold-duotone',
  'arrow-down': 'solar:arrow-down-bold-duotone',
  archive: 'solar:archive-bold-duotone',
  unarchive: 'solar:archive-up-bold-duotone',

  // Categorías (default seed del backend)
  cart: 'solar:cart-3-bold-duotone',
  bus: 'solar:bus-bold-duotone',
  heart: 'solar:heart-bold-duotone',
  game: 'solar:gamepad-bold-duotone',
  briefcase: 'solar:case-minimalistic-bold-duotone',
  food: 'solar:cup-hot-bold-duotone',
  health: 'solar:medical-kit-bold-duotone',

  // Acciones / utilidades
  plus: 'solar:add-circle-bold-duotone',
  edit: 'solar:pen-bold-duotone',
  delete: 'solar:trash-bin-trash-bold-duotone',
  search: 'eva:search-fill',
  filter: 'solar:filter-bold-duotone',
  download: 'solar:download-bold-duotone',
  upload: 'solar:upload-bold-duotone',
});

/**
 * Resuelve un nombre lógico de icono al identificador Iconify.
 * Devuelve un fallback si el key no existe en el registry.
 *
 * @param {string|null|undefined} name - Nombre lógico (ej. `wallet`).
 * @returns {string} Identificador Iconify (ej. `solar:wallet-2-bold-duotone`).
 */
export function resolveIcon(name) {
  if (!name) return FALLBACK_ICON;
  return ICON_REGISTRY[name] ?? FALLBACK_ICON;
}
