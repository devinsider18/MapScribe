import { Alert } from 'react-native';
import { PlaceDeletedWithOrphansError } from '../api/placePhotos';
import {
  DELETE_EMPTY_LIST_TITLE,
  DELETE_PLACE_FAILURE,
  DELETE_PLACE_TITLE,
  DELETE_LIST_NOT_EMPTY_MESSAGE,
  LIST_DELETE_CONFIRMATION,
  LIST_LABELS,
  LIST_NOT_EMPTY_MESSAGE,
  LIST_NOT_EMPTY_TITLE,
  PLACE_LABELS,
  RETRY_MESSAGE,
} from '../constants/messages.mjs';

/**
 * @param {{
 *   markers: ReturnType<typeof import('./useSavedMarkers').default>['markers'],
 *   editingPlace: ReturnType<typeof import('./useSavedMarkers').default>['markers'][number] | null,
 *   deleteSavedList: (listId: string) => void,
 *   deleteSavedMarker: (id: number) => Promise<void>,
 *   closeEditor: () => void,
 *   setEditError: (message: string) => void,
 *   setDeleteDialog: (dialog: { title: string, message: string, onConfirm: () => void } | null) => void
 * }} dependencies
 */
export default function useSavedListActions({
  markers,
  editingPlace,
  deleteSavedList,
  deleteSavedMarker,
  closeEditor,
  setEditError,
  setDeleteDialog,
}) {
  /** @param {ReturnType<typeof import('./useSavedMarkers').default>['listCategories'][number]} category */
  const requestDeleteList = (category) => {
    if (markers.some((marker) => marker.listType === category.id)) {
      Alert.alert(
        LIST_NOT_EMPTY_TITLE,
        LIST_NOT_EMPTY_MESSAGE
      );
      return;
    }

    setDeleteDialog({
      title: DELETE_EMPTY_LIST_TITLE,
      message: LIST_DELETE_CONFIRMATION(category.label),
      onConfirm: () => {
        try {
          deleteSavedList(category.id);
        } catch (error) {
          console.error('Failed to delete saved list:', error);
          Alert.alert(
            LIST_LABELS.deleteFailureTitle,
            DELETE_LIST_NOT_EMPTY_MESSAGE
          );
        }
      },
    });
  };

  /** @param {ReturnType<typeof import('./useSavedMarkers').default>['markers'][number]} place */
  const requestDeletePlace = (place) => {
    setDeleteDialog({
      title: DELETE_PLACE_TITLE,
      message: PLACE_LABELS.deleteConfirmation(place.title),
      onConfirm: async () => {
        const shouldCloseEditor = editingPlace?.id === place.id;
        try {
          await deleteSavedMarker(place.id);
          if (shouldCloseEditor) closeEditor();
        } catch (error) {
          console.error('Failed to delete saved place:', error);
          if (error instanceof PlaceDeletedWithOrphansError) {
            if (shouldCloseEditor) closeEditor();
            Alert.alert(
              PLACE_LABELS.deletedTitle,
              PLACE_LABELS.photoFilesDeletedMessage
            );
            return;
          }
          if (shouldCloseEditor) {
            setEditError(DELETE_PLACE_FAILURE);
          } else {
            Alert.alert(PLACE_LABELS.deleteFailureTitle, RETRY_MESSAGE);
          }
        }
      },
    });
  };

  return { requestDeleteList, requestDeletePlace };
}
