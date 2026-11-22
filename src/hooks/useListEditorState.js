import { useState } from 'react';

/** @typedef {ReturnType<typeof import('./useSavedMarkers').default>['markers'][number]} SavedPlace */
/** @typedef {ReturnType<typeof import('./useSavedMarkers').default>['listCategories'][number]} SavedListCategory */
/** @typedef {{ id: string, label: string, color: string, bg: string }} ListColorOption */

export default function useListEditorState() {
  const [searchQuery, setSearchQuery] = useState('');
  const [editingList, setEditingList] = useState(
    /** @type {SavedListCategory | null} */ (null)
  );
  const [listNameDraft, setListNameDraft] = useState('');
  const [listNameError, setListNameError] = useState('');
  const [expandedList, setExpandedList] = useState(
    /** @type {string | null} */ (null)
  );
  const [editingPlace, setEditingPlace] = useState(
    /** @type {SavedPlace | null} */ (null)
  );
  const [editError, setEditError] = useState('');
  const [createListVisible, setCreateListVisible] = useState(false);
  const [newListName, setNewListName] = useState('');
  const [newListEmoji, setNewListEmoji] = useState('');
  const [newListColor, setNewListColor] = useState(
    /** @type {ListColorOption | null} */ (null)
  );
  const [createListError, setCreateListError] = useState('');
  const [iconListId, setIconListId] = useState(
    /** @type {string | null} */ (null)
  );
  const [iconDraft, setIconDraft] = useState('');
  const [iconColorDraft, setIconColorDraft] = useState(
    /** @type {ListColorOption | null} */ (null)
  );
  const [iconError, setIconError] = useState('');

  const closeEditor = () => {
    setEditingPlace(null);
    setEditError('');
  };

  const closeCreateList = () => {
    setCreateListVisible(false);
    setNewListName('');
    setNewListEmoji('');
    setNewListColor(null);
    setCreateListError('');
  };

  return {
    searchQuery,
    setSearchQuery,
    editingList,
    setEditingList,
    listNameDraft,
    setListNameDraft,
    listNameError,
    setListNameError,
    expandedList,
    setExpandedList,
    editingPlace,
    setEditingPlace,
    editError,
    setEditError,
    createListVisible,
    setCreateListVisible,
    newListName,
    setNewListName,
    newListEmoji,
    setNewListEmoji,
    newListColor,
    setNewListColor,
    createListError,
    setCreateListError,
    iconListId,
    setIconListId,
    iconDraft,
    setIconDraft,
    iconColorDraft,
    setIconColorDraft,
    iconError,
    setIconError,
    closeEditor,
    closeCreateList,
  };
}
