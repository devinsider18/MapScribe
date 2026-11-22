import { MAP_FILTER_ALL } from '../constants/mapConfig.js';

/**
 * @param {{
 *   place: { title: string, notes: string, listType: string, progress: string },
 *   filters: { listType: string, progress: string },
 *   query: string,
 *   categoryId?: string | null
 * }} options
 */
export function placeMatchesSavedListFilters({
  place,
  filters,
  query,
  categoryId = null,
}) {
  if (categoryId && place.listType !== categoryId) return false;
  if (filters.listType !== MAP_FILTER_ALL && place.listType !== filters.listType) return false;
  if (filters.progress !== MAP_FILTER_ALL && place.progress !== filters.progress) return false;
  const normalizedQuery = query.trim().toLocaleLowerCase();
  return !normalizedQuery
    || `${place.title} ${place.notes}`.toLocaleLowerCase().includes(normalizedQuery);
}

/**
 * @param {import('../types/domain').SavedMarker[]} places
 * @returns {Map<string, import('../types/domain').SavedMarker[]>}
 */
export function groupSavedMarkersByList(places) {
  const placesByList = new Map();
  for (const place of places) {
    const listPlaces = placesByList.get(place.listType) ?? [];
    listPlaces.push(place);
    placesByList.set(place.listType, listPlaces);
  }
  return placesByList;
}

/**
 * @param {{
 *   places: import('../types/domain').SavedMarker[],
 *   categories: import('../types/domain').SavedListCategory[],
 *   filters: { listType: string, progress: string },
 *   query: string,
 *   placesByList?: Map<string, import('../types/domain').SavedMarker[]>
 * }} options
 */
export function getVisibleSavedListCategories({
  places,
  categories,
  filters,
  query,
  placesByList = groupSavedMarkersByList(places),
}) {
  return categories.filter((category) => {
    const hasVisibleCategory = placeMatchesSavedListFilters({
      place: { title: '', notes: '', listType: category.id, progress: MAP_FILTER_ALL },
      filters,
      query,
      categoryId: category.id,
    });
    const listPlaces = placesByList.get(category.id) ?? [];
    return hasVisibleCategory || listPlaces.some((place) => (
      placeMatchesSavedListFilters({ place, filters, query, categoryId: category.id })
    ));
  });
}

