import { ScrollView, Text } from 'react-native';
import { LIST_LABELS } from '../constants/messages.mjs';
import {
  getVisibleSavedListCategories,
  groupSavedMarkersByList,
  placeMatchesSavedListFilters,
} from '../models/savedListFilters.mjs';
import { isCustomListId } from '../constants/listIds.mjs';
import SavedListCard from './SavedListCard';
import styles from './SavedListsPanel.styles';

/**
 * @typedef {ReturnType<typeof import('../hooks/useSavedMarkers').default>['markers'][number]} SavedPlace
 * @typedef {ReturnType<typeof import('../hooks/useSavedMarkers').default>['listCategories'][number]} SavedListCategory
 */

/**
 * @param {{
 *   markers: SavedPlace[],
 *   listCategories: SavedListCategory[],
 *   filters: { listType: string, progress: string },
 *   searchQuery: string,
 *   expandedList: string | null,
 *   setExpandedList: (id: string | null) => void,
 *   onChangeIcon: (category: SavedListCategory) => void,
 *   onRename: (category: SavedListCategory) => void,
 *   onDelete: (category: SavedListCategory) => void,
 *   onEditPlace: (place: SavedPlace) => void,
 *   onProgressChange: (place: SavedPlace) => void,
 *   onPhotosChange: (place: SavedPlace, photos: string[]) => Promise<void>,
 *   onDeletePlace: (place: SavedPlace) => void,
 *   onFocusPlace: (place: SavedPlace) => void
 * }} props
 */
export default function SavedListList({
  markers,
  listCategories,
  filters,
  searchQuery,
  expandedList,
  setExpandedList,
  onChangeIcon,
  onRename,
  onDelete,
  onEditPlace,
  onProgressChange,
  onPhotosChange,
  onDeletePlace,
  onFocusPlace,
}) {
  const placesByList = groupSavedMarkersByList(markers);
  const visibleCategories = getVisibleSavedListCategories({
    places: markers,
    categories: listCategories,
    filters,
    query: searchQuery,
    placesByList,
  });

  return (
    <ScrollView contentContainerStyle={styles.listContainer}>
      {visibleCategories.map((category) => {
        const categoryPlaces = placesByList.get(category.id) ?? [];
        const places = categoryPlaces.filter((marker) => (
          placeMatchesSavedListFilters({
            place: marker,
            filters,
            query: searchQuery,
            categoryId: category.id,
          })
        ));
        const isExpanded = searchQuery.trim()
          ? places.length > 0
          : expandedList === category.id;

        return (
          <SavedListCard
            key={category.id}
            category={category}
            places={places}
            listHasPlaces={categoryPlaces.length > 0}
            expanded={isExpanded}
            onToggle={() => setExpandedList(isExpanded ? null : category.id)}
            onChangeIcon={() => onChangeIcon(category)}
            isCustom={isCustomListId(category.id)}
            onRename={() => onRename(category)}
            onDelete={() => onDelete(category)}
            onEditPlace={onEditPlace}
            onProgressChange={onProgressChange}
            onPhotosChange={onPhotosChange}
            onDeletePlace={onDeletePlace}
            onFocusPlace={onFocusPlace}
          />
        );
      })}
      {searchQuery.trim() && !markers.some((marker) => (
        placeMatchesSavedListFilters({ place: marker, filters, query: searchQuery })
      )) ? (
        <Text style={styles.cardEmptyList}>{LIST_LABELS.searchEmpty}</Text>
      ) : null}
    </ScrollView>
  );
}
