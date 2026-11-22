import ConfirmDialog from './ConfirmDialog';
import SavedListEditorDialogs from './SavedListEditorDialogs';
import SavedPlaceEditorDialog from './SavedPlaceEditorDialog';

/**
 * @param {{
 *   savedPlaces: import('../types/domain').SavedPlaces,
 *   listCategories: import('../types/domain').SavedListCategory[],
 *   state: ReturnType<typeof import('../hooks/useListEditorState').default>,
 *   deleteDialog: { title: string, message: string, onConfirm: () => void } | null,
 *   onDeleteDialogClose: () => void,
 *   onDeleteDialogConfirm: () => void,
 *   onCreateList: (name: string) => import('../types/domain').SavedListCategory,
 *   onRenameList: (listId: string, name: string) => void,
 *   updateSavedListIcon: (listId: string, emoji: string | null) => void,
 *   updateSavedListColor: (listId: string, colors: { color: string, bg: string } | null) => void,
 *   onDeletePlace: (place: import('../types/domain').SavedMarker) => void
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
