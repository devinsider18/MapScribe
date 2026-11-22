import { Alert, View } from 'react-native';
import { PhotoCleanupError } from '../api/placePhotos';
import { getNextPlaceProgress } from '../constants/placeProgress.mjs';
import { LIST_COLOR_OPTIONS } from '../constants/listColors.mjs';
import {
  LIST_LABELS,
  PHOTO_LABELS,
  RETRY_MESSAGE,
} from '../constants/messages.mjs';
import useDeleteDialog from '../hooks/useDeleteDialog';
import useListEditorState from '../hooks/useListEditorState';
import usePanelDrag from '../hooks/usePanelDrag';
import useSavedListActions from '../hooks/useSavedListActions';
import SavedListList from './SavedListList';
import SavedListsDialogLayer from './SavedListsDialogLayer';
import SavedListsPanelHandle from './SavedListsPanelHandle';
import SavedListsSearchHeader from './SavedListsSearchHeader';
import styles from './SavedListsPanel.styles';

/** @typedef {ReturnType<typeof import('../hooks/useSavedMarkers').default>['markers'][number]} SavedPlace */
/** @typedef {ReturnType<typeof import('../hooks/useSavedMarkers').default>['listCategories'][number]} SavedListCategory */

/**
 * @param {{
 *   savedPlaces: ReturnType<typeof import('../hooks/useSavedMarkers').default>,
 *   filters: { listType: string, progress: string },
 *   onFocusPlace: (place: SavedPlace) => void,
 *   onDismiss: () => void,
 *   onDragStart: () => void,
 *   onDrag: (distance: number) => void,
 *   onDragEnd: (distance: number, velocity: number) => void
 * }} props
 */
export default function SavedListsPanel({
  savedPlaces,
  filters,
  onFocusPlace,
  onDismiss,
  onDragStart,
  onDrag,
  onDragEnd,
}) {
  const {
    markers,
    listCategories,
    loadError,
    createSavedList,
    updateSavedMarkerPhotos,
    updateSavedMarkerProgress,
    updateSavedListIcon,
    updateSavedListColor,
    deleteSavedMarker,
    renameSavedList,
    deleteSavedList,
  } = savedPlaces;
  const state = useListEditorState();
  const {
    searchQuery,
    setSearchQuery,
    editingPlace,
    setEditingPlace,
    setEditError,
    setExpandedList,
    setCreateListVisible,
    setCreateListError,
    setEditingList,
    setListNameDraft,
    setListNameError,
    setIconListId,
    setIconDraft,
    setIconColorDraft,
    setIconError,
    closeEditor,
  } = state;
  const {
    deleteDialog,
    setDeleteDialog,
    closeDeleteDialog,
    confirmDeleteDialog,
  } = useDeleteDialog();
  const dismissResponder = usePanelDrag(onDragStart, onDrag, onDragEnd);
  const { requestDeleteList, requestDeletePlace } = useSavedListActions({
    markers,
    editingPlace,
    deleteSavedList,
    deleteSavedMarker,
    closeEditor,
    setEditError,
    setDeleteDialog,
  });

  return (
    <View style={styles.panel}>
      <SavedListsPanelHandle
        onDismiss={onDismiss}
        dragHandlers={dismissResponder.panHandlers}
      />
      <SavedListsSearchHeader
        loadError={loadError}
        searchQuery={searchQuery}
        onSearchQueryChange={setSearchQuery}
        onCreateList={() => {
          setCreateListError('');
          setCreateListVisible(true);
        }}
      />
      <SavedListList
        markers={markers}
        listCategories={listCategories}
        filters={filters}
        searchQuery={searchQuery}
        expandedList={state.expandedList}
        setExpandedList={setExpandedList}
        onChangeIcon={(category) => {
          setIconError('');
          setIconListId(category.id);
          setIconDraft(category.emoji || '');
          setIconColorDraft(
            LIST_COLOR_OPTIONS.find((option) => (
              option.color === category.color && option.bg === category.bg
            )) || null
          );
        }}
        onRename={(category) => {
          setEditingList(category);
          setListNameDraft(category.label);
          setListNameError('');
        }}
        onDelete={requestDeleteList}
        onEditPlace={(place) => {
          setEditError('');
          setEditingPlace(place);
        }}
        onProgressChange={(place) => {
          try {
            updateSavedMarkerProgress(place.id, getNextPlaceProgress(place.progress));
          } catch (error) {
            console.error('Failed to update place progress:', error);
            Alert.alert(LIST_LABELS.updatePlaceFailureTitle, RETRY_MESSAGE);
          }
        }}
        onPhotosChange={async (place, photos) => {
          try {
            await updateSavedMarkerPhotos(place.id, photos);
          } catch (error) {
            if (error instanceof PhotoCleanupError) {
              Alert.alert(
                PHOTO_LABELS.removedTitle,
                PHOTO_LABELS.removedCleanupAlert
              );
            }
            throw error;
          }
        }}
        onDeletePlace={requestDeletePlace}
        onFocusPlace={onFocusPlace}
      />
      <SavedListsDialogLayer
        savedPlaces={savedPlaces}
        listCategories={listCategories}
        state={state}
        deleteDialog={deleteDialog}
        onDeleteDialogClose={closeDeleteDialog}
        onDeleteDialogConfirm={confirmDeleteDialog}
        onCreateList={createSavedList}
        onRenameList={renameSavedList}
        updateSavedListIcon={updateSavedListIcon}
        updateSavedListColor={updateSavedListColor}
        onDeletePlace={requestDeletePlace}
      />
    </View>
  );
}
