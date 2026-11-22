import {
  DUPLICATE_LIST_NAME,
  DOMAIN_ERRORS,
  EMPTY_LIST_DELETE_ERROR,
  SAVED_PLACES_LOAD_ERROR,
} from '../constants/messages.mjs';
import { PLACE_PROGRESS } from '../constants/placeProgress.mjs';
import { MAX_PLACE_PHOTOS } from '../constants/placePhotos.mjs';
import { isValidPlaceDate } from '../constants/placeDates.mjs';
import { makeCustomListId, parseCustomListId } from '../constants/listIds.mjs';

/** @typedef {import('../types/domain').Coordinate} Coordinate */
/** @typedef {import('../types/domain').MarkerRow} MarkerRow */
/** @typedef {import('../types/domain').SavedListRow} SavedListRow */
/** @typedef {import('../types/domain').SavedMarker} SavedMarker */
/** @typedef {import('../types/domain').SavedMarkerDraft} SavedMarkerDraft */
/** @typedef {import('../types/domain').SavedTrip} SavedTrip */
/** @typedef {import('../types/domain').TripStopRow} TripStopRow */
/** @typedef {import('../types/domain').SavedListCategory} SavedListCategory */
/** @typedef {import('../types/domain').SavedMarkerStorage} SavedMarkerStorage */
/** @typedef {import('../types/domain').SavedMarkersState} SavedMarkersState */
/** @typedef {import('../types/domain').PlaceProgress} PlaceProgress */

const CUSTOM_LIST_COLORS = [
  { color: '#6750A4', bg: '#EADDFF' },
  { color: '#006A60', bg: '#A8F0E4' },
  { color: '#984061', bg: '#FFD8E6' },
  { color: '#745B00', bg: '#F5E1A4' },
];

/** @param {string[]} photos */
function validatePhotos(photos) {
  if (!Array.isArray(photos) || photos.length > MAX_PLACE_PHOTOS) {
    throw new Error(`A place can have at most ${MAX_PLACE_PHOTOS} photos.`);
  }
}

/** @param {string | null | undefined} progress @returns {progress is PlaceProgress} */
function isPlaceProgress(progress) {
  return Object.values(PLACE_PROGRESS).some((value) => value === progress);
}

/**
 * @param {number} id
 * @param {string} label
 * @returns {SavedListCategory}
 */
function createCustomListCategory(id, label) {
  const colorConfig = CUSTOM_LIST_COLORS[(id - 1) % CUSTOM_LIST_COLORS.length];

  return {
    id: makeCustomListId(id),
    label,
    icon: 'folder',
    ...colorConfig,
  };
}

/**
 * @param {SavedMarkerStorage} storage
 * @param {string} defaultListType
 * @returns {SavedMarker[]}
 */
export function loadSavedMarkers(storage, defaultListType) {
  return storage.getAll().map((marker) => {
    let photos = [];
    if (marker.photos) {
      try {
        const parsedPhotos = JSON.parse(marker.photos);
        if (Array.isArray(parsedPhotos)) photos = parsedPhotos;
      } catch {
        photos = [];
      }
    }

    return {
      id: marker.id,
      coordinate: { latitude: marker.latitude, longitude: marker.longitude },
      title: marker.title ?? '',
      listType: marker.listType || defaultListType,
      photos,
      progress: isPlaceProgress(marker.progress)
        ? marker.progress
        : PLACE_PROGRESS.unvisited,
      notes: marker.notes || '',
      visitedAt: marker.visitedAt || null,
    };
  });
}

/**
 * @param {SavedMarkerStorage} storage
 * @returns {SavedListCategory[]}
 */
export function loadCustomLists(storage) {
  if (!storage.getLists) return [];

  return storage.getLists().map((list) => createCustomListCategory(list.id, list.name));
}

/**
 * @param {SavedMarkerStorage} storage
 * @returns {Record<string, string>}
 */
export function loadListIconOverrides(storage) {
  if (!storage.getListIconOverrides) return {};

  return Object.fromEntries(
    storage.getListIconOverrides().map(({ list_id, emoji }) => [list_id, emoji])
  );
}

/**
 * @param {SavedMarkerStorage} storage
 * @returns {Record<string, { color: string, bg: string }>}
 */
export function loadListColorOverrides(storage) {
  if (!storage.getListColorOverrides) return {};

  return Object.fromEntries(
    storage.getListColorOverrides().map(({ list_id, color, bg }) => [
      list_id,
      { color, bg },
    ])
  );
}

/**
 * @param {SavedMarkerStorage} storage
 * @param {string} listId
 * @param {{ color: string, bg: string } | null} colors
 */
export function saveListColor(storage, listId, colors) {
  storage.setListColor(listId, colors);
}

/**
 * @param {SavedMarkerStorage} storage
 * @param {string} defaultListType
 * @returns {SavedMarkersState}
 */
export function createInitialSavedMarkersState(storage, defaultListType) {
  try {
    return loadSavedState(storage, defaultListType);
  } catch {
    return createEmptySavedMarkersState(SAVED_PLACES_LOAD_ERROR);
  }
}

/**
 * @param {SavedMarkerStorage} storage
 * @param {string} defaultListType
 * @returns {SavedMarkersState}
 */
export function loadSavedState(storage, defaultListType) {
  return {
    markers: loadSavedMarkers(storage, defaultListType),
    customLists: loadCustomLists(storage),
    trips: loadTrips(storage),
    listIconOverrides: loadListIconOverrides(storage),
    listColorOverrides: loadListColorOverrides(storage),
    loadError: null,
  };
}

/** @param {string} loadError @returns {SavedMarkersState} */
export function createEmptySavedMarkersState(loadError) {
  return {
    markers: [],
    customLists: [],
    trips: [],
    listIconOverrides: {},
    listColorOverrides: {},
    loadError,
  };
}

/**
 * @param {SavedMarkerStorage} storage
 * @param {string} name
 * @param {string[]} [reservedNames]
 * @returns {SavedListCategory}
 */
export function createSavedList(storage, name, reservedNames = []) {
  const trimmedName = name.trim();
  if (!trimmedName) throw new Error(DOMAIN_ERRORS.listNameRequired);

  const existingNames = [
    ...storage.getLists().map((list) => list.name),
    ...reservedNames,
  ];
  const hasDuplicateName = existingNames.some((existingName) => (
    existingName.localeCompare(
      trimmedName,
      undefined,
      { sensitivity: 'accent' }
    ) === 0
  ));
  if (hasDuplicateName) {
    throw new Error(DUPLICATE_LIST_NAME);
  }

  const id = storage.insertList(trimmedName);
  return createCustomListCategory(id, trimmedName);
}

/**
 * @param {SavedMarkerStorage} storage
 * @param {{ listId: string, name: string, reservedNames?: string[] }} options
 */
export function renameSavedList(storage, { listId, name, reservedNames = [] }) {
  const trimmedName = name.trim();
  if (!trimmedName) throw new Error(DOMAIN_ERRORS.listNameRequired);

  const lists = storage.getLists();
  const numericId = parseCustomListId(listId);
  if (numericId === null || !lists.some((list) => makeCustomListId(list.id) === listId)) {
    throw new Error(`Saved list ${listId} was not found.`);
  }
  const duplicate = [...lists
    .filter((list) => makeCustomListId(list.id) !== listId)
    .map((list) => list.name), ...reservedNames]
    .some((existingName) => existingName.localeCompare(
      trimmedName,
      undefined,
      { sensitivity: 'accent' }
    ) === 0);
  if (duplicate) throw new Error(DUPLICATE_LIST_NAME);

  storage.renameList(listId, trimmedName);
  return createCustomListCategory(numericId, trimmedName);
}

/**
 * @param {SavedMarkerStorage} storage
 * @param {string} listId
 */
export function deleteEmptySavedList(storage, listId) {
  const markers = storage.getAll();
  if (markers.some((marker) => marker.listType === listId)) {
    throw new Error(EMPTY_LIST_DELETE_ERROR);
  }
  storage.deleteList(listId);
}

/** @param {SavedMarkerStorage} storage @returns {SavedTrip[]} */
export function loadTrips(storage) {
  /** @type {TripStopRow[]} */
  const rows = storage.getTrips?.() ?? [];
  const trips = new Map();
  for (const row of rows) {
    if (!trips.has(row.id)) {
      trips.set(row.id, {
        id: row.id,
        name: row.name,
        startDate: row.start_date,
        endDate: row.end_date,
        markerIds: [],
      });
    }
    if (row.marker_id !== null) trips.get(row.id).markerIds.push(row.marker_id);
  }
  return [...trips.values()];
}

/**
 * @param {SavedMarkerStorage} storage
 * @param {{ name: string, startDate: string, endDate: string }} trip
 * @returns {SavedTrip}
 */
export function createSavedTrip(storage, trip) {
  const { name, startDate, endDate } = validateTrip(trip);
  const id = storage.insertTrip(name, startDate, endDate);
  return { id, name, startDate, endDate, markerIds: [] };
}

/**
 * @param {SavedMarkerStorage} storage
 * @param {number} id
 * @param {{ name: string, startDate: string, endDate: string }} trip
 * @returns {{ name: string, startDate: string, endDate: string }}
 */
export function updateSavedTrip(storage, id, trip) {
  const updatedTrip = validateTrip(trip);
  storage.updateTrip(id, updatedTrip);
  return updatedTrip;
}

/**
 * @param {SavedMarkerStorage} storage
 * @param {number} tripId
 * @param {number[]} markerIds
 * @returns {number[]}
 */
export function updateSavedTripStops(storage, tripId, markerIds) {
  if (new Set(markerIds).size !== markerIds.length) {
    throw new Error(DOMAIN_ERRORS.placeOnlyOnce);
  }
  storage.setTripStops(tripId, markerIds);
  return markerIds;
}

/** @param {SavedMarkerStorage} storage @param {number} id */
export function deleteSavedTrip(storage, id) {
  storage.deleteTrip(id);
}

/**
 * @param {{ name: string, startDate: string, endDate: string }} trip
 * @returns {{ name: string, startDate: string, endDate: string }}
 */
function validateTrip({ name, startDate, endDate }) {
  const trimmedName = name.trim();
  if (!trimmedName) throw new Error(DOMAIN_ERRORS.tripNameRequired);
  if (!isValidPlaceDate(startDate) || !startDate) {
    throw new Error(DOMAIN_ERRORS.tripStartDateInvalid);
  }
  if (!isValidPlaceDate(endDate) || !endDate) {
    throw new Error(DOMAIN_ERRORS.tripEndDateInvalid);
  }
  if (endDate < startDate) {
    throw new Error(DOMAIN_ERRORS.tripEndBeforeStart);
  }
  return { name: trimmedName, startDate, endDate };
}

/**
 * @param {SavedMarkerStorage} storage
 * @param {string} listId
 * @param {string | null} emoji
 */
export function saveListIcon(storage, listId, emoji) {
  storage.setListIcon(listId, emoji);
}

/**
 * @param {SavedMarkerStorage} storage
 * @param {Omit<SavedMarker, 'id'>} markerDraft
 * @returns {SavedMarker}
 */
export function saveMarkerToDatabase(storage, markerDraft) {
  const {
    coordinate,
    title,
    listType,
    photos,
    progress,
    notes,
    visitedAt,
  } = markerDraft;
  validatePhotos(photos);
  validateVisitedAt(visitedAt);
  const id = storage.insert(markerDraft);

  return {
    id,
    coordinate,
    title,
    listType,
    photos,
    progress,
    notes,
    visitedAt,
  };
}

/**
 * @param {SavedMarkerStorage} storage
 * @param {SavedMarker} marker
 * @returns {SavedMarker}
 */
export function updateSavedMarker(storage, marker) {
  validatePhotos(marker.photos);
  validateVisitedAt(marker.visitedAt);
  storage.update(marker);
  return marker;
}

/**
 * @param {SavedMarker} existingMarker
 * @param {SavedMarkerDraft} markerDraft
 * @returns {SavedMarker}
 */
export function mergeSavedMarkerDraft(existingMarker, markerDraft) {
  return {
    ...existingMarker,
    ...Object.fromEntries(
      Object.entries(markerDraft).filter(([, value]) => value !== undefined)
    ),
  };
}

/** @param {string | null} visitedAt */
function validateVisitedAt(visitedAt) {
  if (visitedAt !== null && !isValidPlaceDate(visitedAt)) {
    throw new Error(DOMAIN_ERRORS.visitDateInvalid);
  }
}

/**
 * @param {SavedMarkerStorage} storage
 * @param {number} id
 * @param {string[]} photos
 */
export function updateSavedMarkerPhotos(storage, id, photos) {
  validatePhotos(photos);
  storage.updatePhotos(id, photos);
  return photos;
}

/**
 * @param {SavedMarkerStorage} storage
 * @param {number} id
 * @param {PlaceProgress} progress
 */
export function updateSavedMarkerProgress(storage, id, progress) {
  storage.updateProgress(id, progress);
  return progress;
}

/**
 * @param {SavedMarkerStorage} storage
 * @param {number} id
 */
export function deleteSavedMarker(storage, id) {
  storage.delete(id);
}
