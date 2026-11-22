import { COLORS } from './theme';
import { CATEGORY_LABELS } from './messages.mjs';

export const DEFAULT_LIST_TYPE = 'want_to_go';

/** @type {Array<{
 *   id: string,
 *   label: string,
 *   icon: import('react').ComponentProps<typeof import('@expo/vector-icons').MaterialIcons>['name'],
 *   color: string,
 *   bg: string
 * }>} */
export const LIST_CATEGORIES = [
  {
    id: DEFAULT_LIST_TYPE,
    label: CATEGORY_LABELS.wantToGo,
    icon: 'bookmark-border',
    color: COLORS.listWantToGo,
    bg: COLORS.listWantToGoSurface,
  },
  {
    id: 'favorites',
    label: CATEGORY_LABELS.favorites,
    icon: 'favorite',
    color: COLORS.listFavorite,
    bg: COLORS.dangerContainer,
  },
  {
    id: 'starred_places',
    label: CATEGORY_LABELS.starredPlaces,
    icon: 'star',
    color: COLORS.listStarred,
    bg: COLORS.listStarredSurface,
  },
  {
    id: 'labeled',
    label: CATEGORY_LABELS.labeled,
    icon: 'label',
    color: COLORS.listLabeled,
    bg: COLORS.listLabeledSurface,
  },
  {
    id: 'travel_plans',
    label: CATEGORY_LABELS.travelPlans,
    icon: 'flight',
    color: COLORS.listTravel,
    bg: COLORS.listTravelSurface,
  },
  {
    id: 'saved_trips',
    label: CATEGORY_LABELS.savedTrips,
    icon: 'card-travel',
    color: COLORS.listTrips,
    bg: COLORS.listTripsSurface,
  },
];
