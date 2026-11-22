import { Alert } from 'react-native';
import {
  CREATE_LIST_FAILURE,
  DUPLICATE_LIST_NAME,
  LIST_LABELS,
  LIST_NAME_REQUIRED,
  RENAME_LIST_FAILURE,
  UPDATE_LIST_APPEARANCE_FAILURE,
} from '../constants/messages.mjs';
import {
  CreateListDialog,
  EditListIconDialog,
  EditListNameDialog,
} from './SavedListsDialogs';

/** @typedef {ReturnType<typeof import('../hooks/useSavedMarkers').default>['listCategories'][number]} SavedListCategory */

/**
 * @param {{
 *   listCategories: SavedListCategory[],
 *   state: ReturnType<typeof import('../hooks/useListEditorState').default>,
 *   onCreateList: (name: string) => SavedListCategory,
 *   onRenameList: (listId: string, name: string) => void,
 *   updateSavedListIcon: (listId: string, emoji: string | null) => void,
 *   updateSavedListColor: (listId: string, colors: { color: string, bg: string } | null) => void
 * }} props
 */
export default function SavedListEditorDialogs({
  listCategories,
  state,
  onCreateList,
  onRenameList,
  updateSavedListIcon,
  updateSavedListColor,
}) {
  const {
    editingList,
    setEditingList,
    listNameDraft,
    setListNameDraft,
    listNameError,
    setListNameError,
    createListVisible,
    newListName,
    setNewListName,
    newListEmoji,
    setNewListEmoji,
    newListColor,
    setNewListColor,
    createListError,
    setCreateListError,
    closeCreateList,
    iconListId,
    setIconListId,
    iconDraft,
    setIconDraft,
    iconColorDraft,
    setIconColorDraft,
    iconError,
    setIconError,
  } = state;
  const iconList = listCategories.find((category) => category.id === iconListId);

  const saveListName = () => {
    if (!editingList) return;
    try {
      onRenameList(editingList.id, listNameDraft);
      setEditingList(null);
      setListNameError('');
    } catch (error) {
      if (error instanceof Error && error.message === DUPLICATE_LIST_NAME) {
        setListNameError(DUPLICATE_LIST_NAME);
        return;
      }
      console.error('Failed to rename saved list:', error);
      setListNameError(RENAME_LIST_FAILURE);
    }
  };

  const handleCreateList = () => {
    const name = newListName.trim();
    if (!name) {
      setCreateListError(LIST_NAME_REQUIRED);
      return;
    }

    let newList;
    try {
      newList = onCreateList(name);
    } catch (error) {
      if (error instanceof Error && error.message === DUPLICATE_LIST_NAME) {
        setCreateListError(DUPLICATE_LIST_NAME);
        return;
      }
      console.error('Failed to create saved list:', error);
      setCreateListError(CREATE_LIST_FAILURE);
      return;
    }

    if (newListEmoji.trim()) {
      try {
        updateSavedListIcon(newList.id, newListEmoji.trim());
      } catch (error) {
        console.error('Failed to save the new list icon:', error);
        Alert.alert(LIST_LABELS.createdTitle, LIST_LABELS.emojiSaveFailure);
      }
    }

    if (newListColor) {
      try {
        updateSavedListColor(newList.id, newListColor);
      } catch (error) {
        console.error('Failed to save the new list color:', error);
        Alert.alert(LIST_LABELS.createdTitle, LIST_LABELS.colorSaveFailure);
      }
    }

    state.setExpandedList(newList.id);
    closeCreateList();
  };

  const handleSaveListAppearance = () => {
    if (!iconListId) return;
    try {
      updateSavedListIcon(iconListId, iconDraft.trim() || null);
      updateSavedListColor(iconListId, iconColorDraft);
      setIconListId(null);
      setIconError('');
    } catch (error) {
      console.error('Failed to update saved list appearance:', error);
      setIconError(UPDATE_LIST_APPEARANCE_FAILURE);
    }
  };

  return (
    <>
      <EditListNameDialog
        visible={Boolean(editingList)}
        name={listNameDraft}
        errorMessage={listNameError}
        onNameChange={(/** @type {string} */ name) => {
          setListNameDraft(name);
          setListNameError('');
        }}
        onClose={() => {
          setEditingList(null);
          setListNameError('');
        }}
        onSave={saveListName}
      />
      <CreateListDialog
        visible={createListVisible}
        name={newListName}
        emoji={newListEmoji}
        selectedColorId={newListColor?.id ?? null}
        onColorChange={setNewListColor}
        errorMessage={createListError}
        onNameChange={(/** @type {string} */ name) => {
          setNewListName(name);
          setCreateListError('');
        }}
        onEmojiChange={setNewListEmoji}
        onClose={closeCreateList}
        onCreate={handleCreateList}
      />
      <EditListIconDialog
        list={iconList}
        emoji={iconDraft}
        selectedColorId={iconColorDraft?.id ?? null}
        errorMessage={iconError}
        onEmojiChange={setIconDraft}
        onColorChange={setIconColorDraft}
        onClose={() => setIconListId(null)}
        onSave={handleSaveListAppearance}
      />
    </>
  );
}
