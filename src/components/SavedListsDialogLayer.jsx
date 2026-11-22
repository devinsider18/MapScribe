import ConfirmDialog from './ConfirmDialog';
import SavedListEditorDialogs from './SavedListEditorDialogs';
import SavedPlaceEditorDialog from './SavedPlaceEditorDialog';

/**
 * @param {{
 *   savedPlaces: ReturnType<typeof import('../hooks/useSavedMarkers').default>,
 *   listCategories: ReturnType<typeof import('../hooks/useSavedMarkers').default>['listCategories'],
 *   state: ReturnType<typeof import('../hooks/useListEditorState').default>,
 *   deleteDialog: { title: string, message: string, onConfirm: () => void } | null,
 *   onDeleteDialogClose: () => void,
 *   onDeleteDialogConfirm: () => void,
 *   onCreateList: (name: string) => ReturnType<typeof import('../hooks/useSavedMarkers').default>['listCategories'][number],
 *   onRenameList: (listId: string, name: string) => void,
 *   updateSavedListIcon: (listId: string, emoji: string | null) => void,
 *   updateSavedListColor: (listId: string, colors: { color: string, bg: string } | null) => void,
 *   onDeletePlace: (place: ReturnType<typeof import('../hooks/useSavedMarkers').default>['markers'][number]) => void
 * }} props
 */
export default function SavedListsDialogLayer({
  savedPlaces,
  listCategories,
  state,
  deleteDialog,
  onDeleteDialogClose,
  onDeleteDialogConfirm,
  onCreateList,
  onRenameList,
  updateSavedListIcon,
  updateSavedListColor,
  onDeletePlace,
}) {
  return (
    <>
      <SavedPlaceEditorDialog
        savedPlaces={savedPlaces}
        listCategories={listCategories}
        state={state}
        onDeletePlace={onDeletePlace}
      />
      <ConfirmDialog
        visible={Boolean(deleteDialog)}
        title={deleteDialog?.title ?? ''}
        message={deleteDialog?.message ?? ''}
        onCancel={onDeleteDialogClose}
        onConfirm={onDeleteDialogConfirm}
      />
      <SavedListEditorDialogs
        listCategories={listCategories}
        state={state}
        onCreateList={onCreateList}
        onRenameList={onRenameList}
        updateSavedListIcon={updateSavedListIcon}
        updateSavedListColor={updateSavedListColor}
      />
    </>
  );
}
