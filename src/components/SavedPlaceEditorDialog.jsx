import { PhotoCleanupError } from '../api/placePhotos';
import {
  DEFAULT_PLACE_TITLE,
  PLACE_DATE_FORMAT_ERROR,
  PLACE_LABELS,
} from '../constants/messages.mjs';
import { formatPlaceDate, parsePlaceDate } from '../constants/placeDates.mjs';
import SavePlaceModal from './SavePlaceModal';

/** @typedef {ReturnType<typeof import('../hooks/useSavedMarkers').default>['markers'][number]} SavedPlace */
/** @typedef {ReturnType<typeof import('../hooks/useSavedMarkers').default>['listCategories'][number]} SavedListCategory */

/**
 * @param {{
 *   savedPlaces: ReturnType<typeof import('../hooks/useSavedMarkers').default>,
 *   listCategories: SavedListCategory[],
 *   state: ReturnType<typeof import('../hooks/useListEditorState').default>,
 *   onDeletePlace: (place: SavedPlace) => void
 * }} props
 */
export default function SavedPlaceEditorDialog({
  savedPlaces,
  listCategories,
  state,
  onDeletePlace,
}) {
  const {
    editingPlace,
    setEditingPlace,
    editError,
    setEditError,
    closeEditor,
  } = state;

  const saveEditedPlace = () => {
    if (!editingPlace) return;
    const visitedAtText = editingPlace.visitedAt ?? '';
    const visitedAt = parsePlaceDate(visitedAtText);
    if (visitedAtText.trim() && !visitedAt) {
      setEditError(PLACE_DATE_FORMAT_ERROR);
      return;
    }

    try {
      savedPlaces.updateSavedMarker(editingPlace.id, {
        coordinate: editingPlace.coordinate,
        title: editingPlace.title.trim() || DEFAULT_PLACE_TITLE,
        listType: editingPlace.listType,
        photos: editingPlace.photos,
        progress: editingPlace.progress,
        notes: editingPlace.notes,
        visitedAt,
      });
      closeEditor();
    } catch (error) {
      console.error('Failed to update saved place:', error);
      setEditError(PLACE_LABELS.updateFailure);
    }
  };

  return (
    <SavePlaceModal
      visible={Boolean(editingPlace)}
      title={editingPlace?.title ?? ''}
      selectedListType={editingPlace?.listType ?? ''}
      errorMessage={editError}
      listCategories={listCategories}
      isEditing
      placeId={editingPlace?.id ?? null}
      photos={editingPlace?.photos ?? []}
      progress={editingPlace?.progress ?? 'unvisited'}
      notes={editingPlace?.notes ?? ''}
      visitedAt={formatPlaceDate(editingPlace?.visitedAt)}
      onPhotosChange={async (/** @type {string[]} */ photos) => {
        if (!editingPlace) return;
        try {
          await savedPlaces.updateSavedMarkerPhotos(editingPlace.id, photos);
        } catch (error) {
          if (error instanceof PhotoCleanupError) {
            setEditingPlace((place) => (place ? { ...place, photos } : place));
          }
          throw error;
        }
        setEditingPlace((place) => (place ? { ...place, photos } : place));
      }}
      onProgressChange={(/** @type {import('../types/domain').PlaceProgress} */ progress) => {
        if (!editingPlace) return;
        try {
          savedPlaces.updateSavedMarkerProgress(editingPlace.id, progress);
          setEditingPlace((place) => (place ? { ...place, progress } : place));
        } catch (error) {
          console.error('Failed to update place progress:', error);
          setEditError(PLACE_LABELS.updateFailure);
        }
      }}
      onNotesChange={(/** @type {string} */ notes) => setEditingPlace((place) => (
        place ? { ...place, notes } : place
      ))}
      onVisitedAtChange={(/** @type {string} */ visitedAt) => setEditingPlace((place) => (
        place ? { ...place, visitedAt } : place
      ))}
      onTitleChange={(/** @type {string} */ title) => setEditingPlace((place) => (
        place ? { ...place, title } : place
      ))}
      onListTypeChange={(/** @type {string} */ listType) => setEditingPlace((place) => (
        place ? { ...place, listType } : place
      ))}
      onClose={closeEditor}
      onSave={saveEditedPlace}
      onDelete={() => editingPlace && onDeletePlace(editingPlace)}
    />
  );
}
