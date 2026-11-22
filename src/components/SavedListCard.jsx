import { MaterialIcons } from '@expo/vector-icons';
import { Text, TouchableOpacity, View } from 'react-native';
import { PLACE_PROGRESS_LABELS } from '../constants/placeProgress.mjs';
import {
  LIST_LABELS,
  LIST_PLACE_COUNT_LABEL,
} from '../constants/messages.mjs';
import { COLORS, ICON_SIZE } from '../constants/theme';
import ListCategoryIcon from './ListCategoryIcon';
import PlacePhotoGallery from './PlacePhotoGallery';
import styles from './SavedListsPanel.styles';

/** @typedef {ReturnType<typeof import('../hooks/useSavedMarkers').default>['markers'][number]} SavedPlace */

/**
 * @param {{
 *   category: import('../types/domain').SavedListCategory,
 *   places: SavedPlace[],
 *   listHasPlaces: boolean,
 *   expanded: boolean,
 *   onToggle: () => void,
 *   onChangeIcon: () => void,
 *   onEditPlace: (place: SavedPlace) => void,
 *   onProgressChange: (place: SavedPlace) => void,
 *   onPhotosChange: (place: SavedPlace, photos: string[]) => Promise<void>,
 *   onDeletePlace: (place: SavedPlace) => void,
 *   isCustom: boolean,
 *   onRename: () => void,
 *   onDelete: () => void,
 *   onFocusPlace: (place: SavedPlace) => void
 * }} props
 */
export default function SavedListCard({
  category,
  places,
  listHasPlaces,
  expanded,
  onToggle,
  onChangeIcon,
  onEditPlace,
  onProgressChange,
  onPhotosChange,
  onDeletePlace,
  isCustom,
  onRename,
  onDelete,
  onFocusPlace,
}) {
  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityState={{ expanded }}
          onPress={onToggle}
          style={styles.cardHeaderMain}
        >
          <View style={[styles.cardIcon, { backgroundColor: category.bg }]}>
            <ListCategoryIcon category={category} size={22} color={category.color} />
          </View>
          <View style={styles.cardInfo}>
            <Text style={styles.cardName}>{category.label}</Text>
            <Text style={styles.cardCount}>
              {LIST_PLACE_COUNT_LABEL(places.length)}
            </Text>
          </View>
          <MaterialIcons
            name={expanded ? 'expand-less' : 'expand-more'}
            size={24}
            color={COLORS.textSecondary}
          />
        </TouchableOpacity>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel={LIST_LABELS.changeIconAccessibility(category.label)}
          onPress={onChangeIcon}
          style={styles.cardChangeIconButton}
        >
          <MaterialIcons name="edit" size={ICON_SIZE.small} color={COLORS.textSecondary} />
        </TouchableOpacity>
        {isCustom ? (
          <>
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel={LIST_LABELS.renameAccessibility(category.label)}
              onPress={onRename}
              style={styles.cardChangeIconButton}
            >
              <MaterialIcons
                name="drive-file-rename-outline"
                size={ICON_SIZE.small}
                color={COLORS.textSecondary}
              />
            </TouchableOpacity>
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel={LIST_LABELS.deleteAccessibility(category.label)}
              onPress={onDelete}
              style={styles.cardChangeIconButton}
            >
              <MaterialIcons
                name="delete-outline"
                size={ICON_SIZE.delete}
                color={listHasPlaces ? COLORS.placeholder : COLORS.danger}
              />
            </TouchableOpacity>
          </>
        ) : null}
      </View>

      {expanded ? (
        <View style={styles.cardPlaces}>
          {places.length ? (
            places.map((place) => (
              <View key={place.id} style={styles.placeEntry}>
                <View style={styles.cardPlaceRow}>
                  <MaterialIcons name="place" size={18} color={category.color} />
                  <TouchableOpacity
                    accessibilityRole="button"
                    accessibilityLabel={LIST_LABELS.showPlaceAccessibility(place.title)}
                    onPress={() => onFocusPlace(place)}
                    style={styles.cardPlaceNameButton}
                  >
                    <Text style={styles.cardPlaceName} numberOfLines={1}>{place.title}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    accessibilityRole="button"
                    accessibilityLabel={LIST_LABELS.progressAccessibility(
                      place.title,
                      PLACE_PROGRESS_LABELS[place.progress] || PLACE_PROGRESS_LABELS.unvisited
                    )}
                    onPress={() => onProgressChange(place)}
                    style={[
                      styles.progressButton,
                      place.progress === 'visited' && styles.progressVisited,
                      place.progress === 'planned' && styles.progressPlanned,
                    ]}
                  >
                    <Text style={styles.progressButtonText}>
                      {PLACE_PROGRESS_LABELS[place.progress] || PLACE_PROGRESS_LABELS.unvisited}
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    accessibilityRole="button"
                    accessibilityLabel={LIST_LABELS.editPlaceAccessibility(place.title)}
                    onPress={() => onEditPlace(place)}
                    style={styles.cardPlaceAction}
                  >
                    <MaterialIcons name="edit" size={ICON_SIZE.small} color={COLORS.textSecondary} />
                  </TouchableOpacity>
                  <TouchableOpacity
                    accessibilityRole="button"
                    accessibilityLabel={LIST_LABELS.deletePlaceAccessibility(place.title)}
                    onPress={() => onDeletePlace(place)}
                    style={styles.cardPlaceAction}
                  >
                    <MaterialIcons
                      name="delete-outline"
                      size={ICON_SIZE.delete}
                      color={COLORS.danger}
                    />
                  </TouchableOpacity>
                </View>
                <PlacePhotoGallery
                  placeId={place.id}
                  photos={place.photos ?? []}
                  onPhotosChange={(photos) => onPhotosChange(place, photos)}
                />
              </View>
            ))
          ) : (
            <Text style={styles.cardEmptyList}>{LIST_LABELS.empty}</Text>
          )}
        </View>
      ) : null}
    </View>
  );
}
