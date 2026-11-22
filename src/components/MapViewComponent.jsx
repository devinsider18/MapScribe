import { useEffect, useRef, useState } from 'react';
import {
  Alert,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import MapView, { PROVIDER_GOOGLE } from 'react-native-maps';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { DEFAULT_LIST_TYPE } from '../constants/listCategories';
import {
  PhotoCleanupError,
  PlaceDeletedWithOrphansError,
} from '../api/placePhotos';
import {
  CLEAN_MAP_STYLE,
  LOCATION_NOTICE_INSET,
  MAP_FILTER_ALL,
  MAP_FILTER_BAR_HEIGHT,
  MAP_DELTA,
} from '../constants/mapConfig';
import {
  DEFAULT_PLACE_TITLE,
  DELETE_PLACE_FAILURE,
  DELETE_PLACE_TITLE,
  PLACE_DATE_FORMAT_ERROR,
  PLACE_LABELS,
} from '../constants/messages.mjs';
import { formatPlaceDate, parsePlaceDate } from '../constants/placeDates.mjs';
import { COLORS, RADII, SPACING } from '../constants/theme';
import MapMarkers from './MapMarkers';
import PlaceDetailsModal from './PlaceDetailsModal';
import SavePlaceModal from './SavePlaceModal';
import ConfirmDialog from './ConfirmDialog';
import MapFilterBar from './MapFilterBar';
import useMapLocation from '../hooks/useMapLocation';

/**
 * @typedef {{
 *   visible: boolean,
 *   coords: { latitude: number, longitude: number } | null,
 *   title: string,
 *   listType: string,
 *   markerId: number | null,
 *   photos: string[],
 *   progress: import('../types/domain').PlaceProgress,
 *   notes: string,
 *   visitedAt: string
 * }} PlaceModalState
 */

/** @type {PlaceModalState} */
const EMPTY_MODAL_STATE = {
  visible: false,
  coords: null,
  title: '',
  listType: DEFAULT_LIST_TYPE,
  markerId: null,
  photos: [],
  progress: 'unvisited',
  notes: '',
  visitedAt: '',
};

/**
 * @param {{
 *   savedPlaces: ReturnType<typeof import('../hooks/useSavedMarkers').default>,
 *   filters: { listType: string, progress: string },
 *   onFiltersChange: (filters: { listType: string, progress: string }) => void,
 *   focusPlace: (
 *     ReturnType<typeof import('../hooks/useSavedMarkers').default>['markers'][number]
 *     & { focusKey: number }
 *   ) | null,
 *   onFocusPlaceHandled: () => void,
 *   locationRequestId: number,
 *   onLocationAvailabilityChange: (available: boolean) => void
 * }} props
 */
export default function MapViewComponent({
  savedPlaces,
  filters,
  onFiltersChange,
  focusPlace,
  onFocusPlaceHandled,
  locationRequestId,
  onLocationAvailabilityChange,
}) {
  const insets = useSafeAreaInsets();
  const mapRef = useRef(
    /** @type {import('react-native-maps').default | null} */ (null)
  );
  const {
    region,
    setRegion,
    locationNotice,
    currentLocation,
  } = useMapLocation(locationRequestId, onLocationAvailabilityChange);
  const {
    markers,
    listCategories,
    loadError,
    addSavedMarker,
    updateSavedMarker,
    deleteSavedMarker,
  } = savedPlaces;
  const [modalState, setModalState] = useState(EMPTY_MODAL_STATE);
  const [selectedPlaceId, setSelectedPlaceId] = useState(
    /** @type {number | null} */ (null)
  );
  const [saveError, setSaveError] = useState('');
  const [deleteConfirmationVisible, setDeleteConfirmationVisible] = useState(false);

  /** @param {import('react-native-maps').LongPressEvent} event */
  const handleLongPress = (event) => {
    setSaveError('');
    setModalState({
      visible: true,
      coords: event.nativeEvent.coordinate,
      title: '',
      listType: DEFAULT_LIST_TYPE,
      markerId: null,
      photos: [],
      progress: 'unvisited',
      notes: '',
      visitedAt: '',
    });
  };

  useEffect(() => {
    if (!focusPlace) return;
    mapRef.current?.animateToRegion({
      ...focusPlace.coordinate,
      latitudeDelta: MAP_DELTA / 2,
      longitudeDelta: MAP_DELTA / 2,
    });
  }, [focusPlace]);

  useEffect(() => {
    if (!currentLocation) return;
    mapRef.current?.animateToRegion({
      latitude: currentLocation.coords.latitude,
      longitude: currentLocation.coords.longitude,
      latitudeDelta: MAP_DELTA,
      longitudeDelta: MAP_DELTA,
    }, 650);
  }, [currentLocation]);

  /**
   * @param {ReturnType<typeof import('../hooks/useSavedMarkers').default>['markers'][number]} marker
   */
  const handleMarkerPress = (marker) => {
    setSaveError('');
    onFocusPlaceHandled();
    setSelectedPlaceId(marker.id);
  };

  const selectedPlace = markers.find((marker) => marker.id === focusPlace?.id)
    ?? markers.find((marker) => marker.id === selectedPlaceId)
    ?? null;
  const selectedCategory = listCategories.find(
    (category) => category.id === selectedPlace?.listType
  ) ?? listCategories[0];

  const handleEditSelectedPlace = () => {
    if (!selectedPlace) return;

    setModalState({
      visible: true,
      coords: selectedPlace.coordinate,
      title: selectedPlace.title,
      listType: selectedPlace.listType,
      markerId: selectedPlace.id,
      photos: selectedPlace.photos ?? [],
      progress: selectedPlace.progress ?? 'unvisited',
      notes: selectedPlace.notes ?? '',
      visitedAt: formatPlaceDate(selectedPlace.visitedAt),
    });
    setSelectedPlaceId(null);
    onFocusPlaceHandled();
  };

  const handleClosePlaceDetails = () => {
    setSelectedPlaceId(null);
    onFocusPlaceHandled();
  };

  const handleCloseModal = () => {
    setModalState(EMPTY_MODAL_STATE);
    setSaveError('');
  };

  /** @param {string} title */
  const handleTitleChange = (title) => {
    setModalState((current) => ({ ...current, title }));
  };

  /** @param {string} notes */
  const handleNotesChange = (notes) => {
    setModalState((current) => ({ ...current, notes }));
  };

  /** @param {string} visitedAt */
  const handleVisitedAtChange = (visitedAt) => {
    setModalState((current) => ({ ...current, visitedAt }));
  };

  /** @param {string[]} photos */
  const handlePhotosChange = async (photos) => {
    if (modalState.markerId === null) return;

    try {
      await savedPlaces.updateSavedMarkerPhotos(modalState.markerId, photos);
    } catch (error) {
      if (error instanceof PhotoCleanupError) {
        setModalState((current) => ({ ...current, photos }));
      }
      throw error;
    }
    setModalState((current) => ({ ...current, photos }));
  };

  /** @param {import('../types/domain').PlaceProgress} progress */
  const handleProgressChange = (progress) => {
    if (modalState.markerId === null) return;

    try {
      savedPlaces.updateSavedMarkerProgress(modalState.markerId, progress);
      setModalState((current) => ({ ...current, progress }));
    } catch (error) {
      console.error('Failed to update place progress:', error);
      setSaveError(PLACE_LABELS.updateFailure);
    }
  };

  /** @param {string} listType */
  const handleListTypeChange = (listType) => {
    setModalState((current) => ({ ...current, listType }));
  };

  const handleSavePlace = () => {
    if (!modalState.coords) {
      setSaveError(PLACE_LABELS.selectLocation);
      return;
    }
    const visitedAt = parsePlaceDate(modalState.visitedAt);
    if (modalState.visitedAt.trim() && !visitedAt) {
      setSaveError(PLACE_DATE_FORMAT_ERROR);
      return;
    }

    try {
      const title = modalState.title.trim() || DEFAULT_PLACE_TITLE;
      if (modalState.markerId === null) {
        addSavedMarker({
          coordinate: modalState.coords,
          title,
          listType: modalState.listType,
          notes: modalState.notes,
          visitedAt,
        });
      } else {
        updateSavedMarker(modalState.markerId, {
          coordinate: modalState.coords,
          title,
          listType: modalState.listType,
          photos: modalState.photos,
          progress: modalState.progress,
          notes: modalState.notes,
          visitedAt,
        });
      }
      handleCloseModal();
    } catch (error) {
      console.error('Failed to save place:', error);
      setSaveError(PLACE_LABELS.saveFailure);
    }
  };

  const handleDeletePlace = () => {
    if (modalState.markerId === null) return;
    setDeleteConfirmationVisible(true);
  };

  const confirmDeletePlace = async () => {
    if (modalState.markerId === null) return;
    const markerId = modalState.markerId;
    setDeleteConfirmationVisible(false);
    try {
      await deleteSavedMarker(markerId);
      handleCloseModal();
    } catch (error) {
      console.error('Failed to delete place:', error);
      if (error instanceof PlaceDeletedWithOrphansError) {
        handleCloseModal();
        Alert.alert(PLACE_LABELS.deletedTitle, PLACE_LABELS.photoFilesDeletedMessage);
      } else {
        setSaveError(DELETE_PLACE_FAILURE);
      }
    }
  };

  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        provider={PROVIDER_GOOGLE}
        style={styles.map}
        showsUserLocation
        showsMyLocationButton={false}
        showsPointsOfInterests={false}
        toolbarEnabled={false}
        initialRegion={region ?? undefined}
        region={region ?? undefined}
        onRegionChangeComplete={setRegion}
        customMapStyle={CLEAN_MAP_STYLE}
        onLongPress={handleLongPress}
      >
        <MapMarkers
          markers={markers.filter((marker) => (
            (filters.listType === MAP_FILTER_ALL || marker.listType === filters.listType)
            && (filters.progress === MAP_FILTER_ALL || marker.progress === filters.progress)
          ))}
          listCategories={listCategories}
          onMarkerPress={handleMarkerPress}
        />
      </MapView>
      <MapFilterBar
        filters={filters}
        listCategories={listCategories}
        onFiltersChange={onFiltersChange}
        top={insets.top + SPACING.sm}
      />
      <View
        pointerEvents="none"
        style={[styles.statusBarSurface, { height: insets.top }]}
      />
      {locationNotice ? (
        <Text style={[styles.locationNotice, { top: insets.top + LOCATION_NOTICE_INSET + MAP_FILTER_BAR_HEIGHT }]}>
          {locationNotice}
        </Text>
      ) : null}
      {loadError ? (
        <Text style={[styles.loadError, { top: insets.top + LOCATION_NOTICE_INSET + MAP_FILTER_BAR_HEIGHT }]}>
          {loadError}
        </Text>
      ) : null}
      <PlaceDetailsModal
        place={selectedPlace}
        category={selectedCategory}
        onClose={handleClosePlaceDetails}
        onEdit={handleEditSelectedPlace}
      />
      <SavePlaceModal
        visible={modalState.visible}
        title={modalState.title}
        selectedListType={modalState.listType}
        errorMessage={saveError}
        listCategories={listCategories}
        placeId={modalState.markerId}
        photos={modalState.photos}
        progress={modalState.progress}
        notes={modalState.notes}
        visitedAt={modalState.visitedAt}
        onPhotosChange={handlePhotosChange}
        onProgressChange={handleProgressChange}
        onNotesChange={handleNotesChange}
        onVisitedAtChange={handleVisitedAtChange}
        isEditing={modalState.markerId !== null}
        onTitleChange={handleTitleChange}
        onListTypeChange={handleListTypeChange}
        onClose={handleCloseModal}
        onSave={handleSavePlace}
        onDelete={handleDeletePlace}
      />
      <ConfirmDialog
        visible={deleteConfirmationVisible}
        title={DELETE_PLACE_TITLE}
        message={PLACE_LABELS.deleteConfirmation(modalState.title)}
        onCancel={() => setDeleteConfirmationVisible(false)}
        onConfirm={confirmDeletePlace}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  map: { flex: 1 },
  statusBarSurface: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    backgroundColor: COLORS.appBarSurface,
  },
  locationNotice: {
    position: 'absolute',
    left: LOCATION_NOTICE_INSET,
    right: LOCATION_NOTICE_INSET,
    padding: SPACING.md,
    borderRadius: RADII.sm,
    backgroundColor: COLORS.warningSurface,
    color: COLORS.warningText,
  },
  loadError: {
    position: 'absolute',
    top: LOCATION_NOTICE_INSET,
    left: LOCATION_NOTICE_INSET,
    right: LOCATION_NOTICE_INSET,
    padding: SPACING.md,
    borderRadius: RADII.sm,
    backgroundColor: COLORS.dangerContainer,
    color: COLORS.danger,
  },
});
