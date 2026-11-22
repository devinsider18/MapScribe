export const DEFAULT_PLACE_TITLE = 'Unlabeled Place';
export const SAVED_PLACES_LOAD_ERROR = 'Saved places could not be loaded.';
export const DUPLICATE_LIST_NAME = 'A list with this name already exists.';
export const DELETE_PLACE_TITLE = 'Delete place?';
export const DELETE_PLACE_FAILURE = 'Could not delete this place. Please try again.';

export const ACTION_LABELS = {
  cancel: 'Cancel',
  create: 'Create',
  delete: 'Delete',
  save: 'Save',
  saveChanges: 'Save changes',
};
export const RETRY_MESSAGE = 'Please try again.';

export const LOCATION_UNAVAILABLE =
  'Location is unavailable. You can still browse the map and save places.';
export const LOCATION_LOOKUP_FAILED =
  'Could not determine your location. You can still browse the map and save places.';
export const LIST_NAME_REQUIRED = 'Enter a name for your list.';
export const RENAME_LIST_FAILURE = 'Could not rename this list. Please try again.';
export const CREATE_LIST_FAILURE = 'Could not create this list. Please try again.';
export const UPDATE_LIST_APPEARANCE_FAILURE = 'Could not update this list. Please try again.';
export const PLACE_DATE_FORMAT_ERROR = 'Enter the date as DD.MM.YYYY.';
export const LIST_NOT_EMPTY_TITLE = 'List is not empty';
export const LIST_NOT_EMPTY_MESSAGE =
  'Move or remove all places from this list before deleting it.';
export const DELETE_EMPTY_LIST_TITLE = 'Delete empty list?';
export const DELETE_LIST_NOT_EMPTY_MESSAGE =
  'Move or remove all places from this list, then try again.';
export const EMPTY_LIST_DELETE_ERROR = 'Move or remove all places before deleting this list.';
/** @param {string} label */
export const LIST_DELETE_CONFIRMATION = (label) => (
  `Delete "${label}"? This list must be empty.`
);

export const APP_LABELS = {
  centerMap: 'Center map on current location',
  locationUnavailable: 'Current location unavailable',
  trips: 'Trip plans',
  lists: 'Lists',
};

export const DATE_PICKER_LABELS = {
  selectDate: 'Select date',
  previousMonth: 'Previous month',
  nextMonth: 'Next month',
  clear: 'Clear',
  cancel: 'Cancel',
  confirm: 'OK',
};

export const MAP_FILTER_LABELS = {
  allLists: 'All lists',
  anyStatus: 'Any status',
  notVisited: 'Not visited',
  planned: 'Planned',
  visited: 'Visited',
};

export const PLACE_LABELS = {
  personalNote: 'Personal note',
  visitDateOptional: 'Visit date (optional)',
  visitDate: 'Visit date',
  selectList: 'Select List',
  progress: 'Progress',
  editTitle: 'Edit Place',
  saveTitle: 'Save Place',
  editSubtitle: 'Update the name or list for this place.',
  saveSubtitle: 'Add custom name and choose a list for this location.',
  titlePlaceholder: 'Place name (e.g., Best Coffee)',
  notesPlaceholder: 'What should you remember about this place?',
  selectLocation: 'Select a location on the map before saving.',
  saveFailure: 'Could not save this place. Please try again.',
  updateFailure: 'Could not update this place. Please try again.',
  deletedTitle: 'Place deleted',
  deleteFailureTitle: 'Could not delete place',
  photoFilesDeletedMessage: 'Some attached photo files could not be removed.',
  closeDetails: 'Close place details',
  edit: 'Edit place',
  /** @param {string} name */
  deleteConfirmation: (name) => `Remove "${name}" from your saved places?`,
};

export const PHOTO_LABELS = {
  permissionDenied: 'Photo access permission was not granted.',
  storageUnavailable: 'Persistent photo storage is unavailable on this device.',
  deleteFilesFailure: 'One or more saved place photos could not be deleted.',
  updatedCleanupFailure: 'The photo was removed, but its local file could not be deleted.',
  deletedCleanupFailure: 'The place was deleted, but some photo files could not be removed.',
  addFailure: 'Could not add this photo. Please try again.',
  addTitle: 'Add photo',
  chooseSource: 'Choose where to get a photo.',
  library: 'Photo library',
  camera: 'Camera',
  cancel: 'Cancel',
  add: 'Add',
  open: 'Open photo',
  remove: 'Remove photo',
  close: 'Close photo',
  empty: 'No photos added yet.',
  removeFailure: 'Could not remove this photo. Please try again.',
  removedCleanupFailure: 'Photo removed, but its local file could not be cleaned up.',
  removedTitle: 'Photo removed',
  removedCleanupAlert: 'The photo was removed, but its local file could not be deleted.',
};

export const LIST_LABELS = {
  defaultColor: 'Use default list color',
  default: 'Default',
  defaultIcon: 'Use default list icon',
  renameTitle: 'Rename list',
  createTitle: 'Create a list',
  createSubtitle: 'Give your saved places a new home.',
  namePlaceholder: 'List name',
  iconOptional: 'List icon (optional)',
  chooseMapIcon: 'Choose a map icon.',
  colorOptional: 'List color (optional)',
  appearanceTitle: 'Change list appearance',
  color: 'List color',
  panelTitle: 'Your lists',
  panelSubtitle: 'Saved places, organized your way.',
  closePanel: 'Close lists',
  searchAccessibility: 'Search saved places',
  searchPlaceholder: 'Search your places or notes',
  create: 'New list',
  searchEmpty: 'No saved places match this search.',
  empty: 'No places yet',
  createdTitle: 'List created',
  emojiSaveFailure: 'The list was created, but its emoji could not be saved.',
  colorSaveFailure: 'The list was created, but its color could not be saved.',
  updatePlaceFailureTitle: 'Could not update place',
  deleteFailureTitle: 'Could not delete list',
  /** @param {string} name */
  colorAccessibility: (name) => `${name} list color`,
  /** @param {string} name */
  iconAccessibility: (name) => `${name} map icon`,
  /** @param {string} name */
  changeIconAccessibility: (name) => `Change ${name} icon`,
  /** @param {string} name */
  renameAccessibility: (name) => `Rename ${name}`,
  /** @param {string} name */
  deleteAccessibility: (name) => `Delete ${name}`,
  /** @param {string} name */
  showPlaceAccessibility: (name) => `Show ${name} on map`,
  /** @param {string} name @param {string} status */
  progressAccessibility: (name, status) => (
    `Change progress for ${name}. Current status: ${status}`
  ),
  /** @param {string} name */
  editPlaceAccessibility: (name) => `Edit ${name}`,
  /** @param {string} name */
  deletePlaceAccessibility: (name) => `Delete ${name}`,
};

export const TRIP_LABELS = {
  edit: 'Edit trip',
  delete: 'Delete',
  emptyStops: 'No stops added yet.',
  addPlaces: 'Add saved places',
  closePanel: 'Close trip plans',
  title: 'Trip plans',
  subtitle: 'Plan your journey and organize its stops.',
  create: 'New',
  empty: 'No trip plans yet. Create one to get started.',
  deleteTitle: 'Delete trip?',
  createTitle: 'Create trip',
  /** @param {string} name */
  deleteConfirmation: (name) => `Delete "${name}"? Saved places will not be deleted.`,
  namePlaceholder: 'Trip name',
  startDate: 'Start date',
  endDate: 'End date',
  startDateAccessibility: 'Trip start date',
  endDateAccessibility: 'Trip end date',
  dateFormatError: 'Enter both dates as DD.MM.YYYY.',
  saveFailure: 'Could not save this trip.',
  deleteFailureTitle: 'Could not delete trip',
  updateStopsFailureTitle: 'Could not update stops',
  /** @param {string} name */
  movePlaceUp: (name) => `Move ${name} up`,
  /** @param {string} name */
  movePlaceDown: (name) => `Move ${name} down`,
  /** @param {string} name */
  removePlace: (name) => `Remove ${name} from trip`,
};

export const DOMAIN_ERRORS = {
  listNameRequired: 'List name is required.',
  placeOnlyOnce: 'A place can only appear once in a trip.',
  tripStopsMustReferencePlaces: 'Trip stops must reference saved places.',
  tripNameRequired: 'Trip name is required.',
  tripStartDateInvalid: 'Enter a valid trip start date.',
  tripEndDateInvalid: 'Enter a valid trip end date.',
  tripEndBeforeStart: 'Trip end date cannot be before its start date.',
  visitDateInvalid: 'Enter a valid visit date.',
};

/** @param {number} count @param {number} maximum */
export const PHOTO_COUNT_LABEL = (count, maximum) => `Photos (${count}/${maximum})`;
/** @param {string} date */
export const PLACE_VISITED_DATE_LABEL = (date) => `Visited on ${date}`;
/** @param {number} count */
export const LIST_PLACE_COUNT_LABEL = (count) => `${count} ${count === 1 ? 'place' : 'places'}`;
/** @param {number} count */
export const TRIP_STOP_COUNT_LABEL = (count) => `${count} ${count === 1 ? 'stop' : 'stops'}`;

export const CATEGORY_LABELS = {
  wantToGo: 'Want to go',
  favorites: 'Favorites',
  starredPlaces: 'Starred places',
  labeled: 'Labeled',
  travelPlans: 'Travel Plans',
  savedTrips: 'Saved trips',
};
