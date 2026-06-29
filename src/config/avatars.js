/**
 * Catálogo de avatares disponibles para el usuario.
 *
 * Los archivos viven en `public/avatars/` y Vite los sirve en
 * `/avatars/<archivo>`. Para añadir o quitar avatares, edita
 * `AVATAR_COUNT` o las extensiones — los archivos deben llamarse
 * `avatar-NN.webp` (con padding de 2 dígitos).
 */

const AVATAR_BASE_PATH = '/avatars';
const AVATAR_EXTENSION = 'webp';
const AVATAR_COUNT = 25;

const padId = (n) => String(n).padStart(2, '0');

export const AVATAR_OPTIONS = Array.from({ length: AVATAR_COUNT }, (_, index) => {
  const id = `avatar-${padId(index + 1)}`;
  return { id, src: `${AVATAR_BASE_PATH}/${id}.${AVATAR_EXTENSION}` };
});

/**
 * Busca un avatar por su id.
 * @param {string|null|undefined} id - Identificador del avatar.
 * @returns {object|null} El avatar o null si no existe.
 */
export function findAvatarById(id) {
  if (!id) return null;
  return AVATAR_OPTIONS.find((avatar) => avatar.id === id) ?? null;
}
