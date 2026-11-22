export const CUSTOM_LIST_PREFIX = 'custom_';

/** @param {number} id */
export function makeCustomListId(id) {
  if (!Number.isSafeInteger(id) || id < 1) {
    throw new RangeError('Custom list IDs must be positive safe integers.');
  }
  return `${CUSTOM_LIST_PREFIX}${id}`;
}

/** @param {unknown} id @returns {number | null} */
export function parseCustomListId(id) {
  if (typeof id !== 'string' || !id.startsWith(CUSTOM_LIST_PREFIX)) return null;
  const suffix = id.slice(CUSTOM_LIST_PREFIX.length);
  if (!/^[1-9]\d*$/.test(suffix)) return null;
  const numericId = Number(suffix);
  return Number.isSafeInteger(numericId) ? numericId : null;
}

/** @param {unknown} id */
export function isCustomListId(id) {
  return parseCustomListId(id) !== null;
}
