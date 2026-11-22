/** @typedef {import('react').ComponentProps<typeof import('@expo/vector-icons').MaterialIcons>['name']} MaterialIconName */

/** @type {MaterialIconName[]} */
export const MAP_ICON_NAMES = [
  'map',
  'place',
  'location-on',
  'pin-drop',
  'my-location',
  'location-searching',
  'near-me',
  'navigation',
  'explore',
  'public',
  'terrain',
  'layers',
  'satellite',
  'directions',
  'directions-walk',
  'directions-bike',
  'directions-car',
  'directions-transit',
  'flight',
  'train',
  'local-parking',
  'streetview',
];

const MATERIAL_ICON_PREFIX = 'material-icon:';

/** @param {MaterialIconName} iconName */
export function encodeMaterialIcon(iconName) {
  return `${MATERIAL_ICON_PREFIX}${iconName}`;
}

/**
 * @param {string} value
 * @returns {MaterialIconName | null}
 */
export function getMaterialIconName(value) {
  if (typeof value !== 'string' || !value.startsWith(MATERIAL_ICON_PREFIX)) {
    return null;
  }

  const iconName = value.slice(MATERIAL_ICON_PREFIX.length);
  return MAP_ICON_NAMES.find((name) => name === iconName) ?? null;
}
