import { useCallback, useMemo, useState } from 'react';
import {
  addMarkerToDb,
  addSavedListToDb,
  deleteMarkerFromDb,
  getMarkers,
  getSavedLists,
  getListIconOverrides,
  getListColorOverrides,
  getTrips,
  initDatabase,
  addTripToDb,
  updateTripInDb,
  deleteTripFromDb,
  replaceTripStopsInDb,
  renameSavedListInDb,
  deleteEmptySavedListFromDb,
  setListIconOverride,
  setListColorOverride,
  updateMarkerPhotosInDb,
  updateMarkerProgressInDb,
  updateMarkerInDb,
} from '../api/database';
import {
  createPhotoCleanupError,
  deletePlacePhotoFiles,
} from '../api/placePhotos';
import { DEFAULT_LIST_TYPE, LIST_CATEGORIES } from '../constants/listCategories';
import { SAVED_PLACES_LOAD_ERROR } from '../constants/messages.mjs';
import { PLACE_PROGRESS } from '../constants/placeProgress.mjs';
import {
  createInitialSavedMarkersState,
  createEmptySavedMarkersState,
  createSavedList as insertSavedList,
  deleteSavedMarker,
  loadSavedState,
  mergeSavedMarkerDraft,
  saveListIcon,
  saveListColor,
  saveMarkerToDatabase,
  updateSavedMarker,
  updateSavedMarkerPhotos,
  updateSavedMarkerProgress,
  renameSavedList as renameList,
  deleteEmptySavedList as deleteList,
  createSavedTrip as insertTrip,
  updateSavedTrip as updateTrip,
  updateSavedTripStops as setTripStops,
  deleteSavedTrip as removeTrip,
} from '../models/savedMarkers.mjs';
import type {
  NewSavedMarkerDraft,
  PlaceProgress,
  SavedListCategory,
  SavedMarkerDraft,
  SavedMarkerStorage,
  SavedMarkersState,
  SavedPlaces,
  SavedTrip,
} from '../types/domain';

const markerStorage: SavedMarkerStorage = {
  initialize: initDatabase,
  getAll: getMarkers,
  getLists: getSavedLists,
  getListIconOverrides,
  getListColorOverrides,
  getTrips,
  insert: addMarkerToDb,
  insertList: addSavedListToDb,
  setListIcon: setListIconOverride,
  setListColor: setListColorOverride,
  update: updateMarkerInDb,
  renameList: renameSavedListInDb,
  deleteList: deleteEmptySavedListFromDb,
  insertTrip: addTripToDb,
  updateTrip: updateTripInDb,
  deleteTrip: deleteTripFromDb,
  setTripStops: replaceTripStopsInDb,
  updatePhotos: updateMarkerPhotosInDb,
  updateProgress: updateMarkerProgressInDb,
  delete: deleteMarkerFromDb,
};

export default function useSavedMarkers(): SavedPlaces {
  const [savedMarkersState, setSavedMarkersState] = useState<SavedMarkersState>(() => {
    try {
      markerStorage.initialize();
    } catch {
      return createEmptySavedMarkersState(SAVED_PLACES_LOAD_ERROR);
    }
    return createInitialSavedMarkersState(markerStorage, DEFAULT_LIST_TYPE);
  });

  const reloadSavedMarkers = useCallback(() => {
    try {
      setSavedMarkersState(loadSavedState(markerStorage, DEFAULT_LIST_TYPE));
    } catch (error) {
      console.error('Failed to reload saved places:', error);
      setSavedMarkersState((current) => ({
        ...current,
        loadError: SAVED_PLACES_LOAD_ERROR,
      }));
    }
  }, []);

  const addSavedMarker = useCallback((markerDraft: NewSavedMarkerDraft) => {
    const marker = saveMarkerToDatabase(markerStorage, {
      ...markerDraft,
      photos: [],
      progress: PLACE_PROGRESS.unvisited,
      notes: markerDraft.notes ?? '',
      visitedAt: markerDraft.visitedAt ?? null,
    });

    setSavedMarkersState((current) => ({
      ...current,
      markers: [...current.markers, marker],
    }));
  }, []);

  const updateExistingMarker = useCallback((id: number, markerDraft: SavedMarkerDraft) => {
    setSavedMarkersState((current) => {
      const existingMarker = current.markers.find((marker) => marker.id === id);
      if (!existingMarker) throw new Error(`Saved place ${id} was not found.`);
      const marker = updateSavedMarker(
        markerStorage,
        mergeSavedMarkerDraft(existingMarker, markerDraft)
      );

      return {
        ...current,
        markers: current.markers.map((savedMarker) => (
          savedMarker.id === id ? marker : savedMarker
        )),
      };
    });
  }, []);

  const updateExistingMarkerPhotos = useCallback(async (id: number, photos: string[]) => {
    const existingMarker = savedMarkersState.markers.find((marker) => marker.id === id);
    if (!existingMarker) throw new Error(`Saved place ${id} was not found.`);
    const removedPhotos = existingMarker.photos.filter((photo) => !photos.includes(photo));

    updateSavedMarkerPhotos(markerStorage, id, photos);
    setSavedMarkersState((current) => ({
      ...current,
      markers: current.markers.map((marker) => (
        marker.id === id ? { ...marker, photos } : marker
      )),
    }));

    try {
      await deletePlacePhotoFiles(removedPhotos);
    } catch (error) {
      throw createPhotoCleanupError('updated', error);
    }
  }, [savedMarkersState.markers]);

  const updateExistingMarkerProgress = useCallback((id: number, progress: PlaceProgress) => {
    updateSavedMarkerProgress(markerStorage, id, progress);
    setSavedMarkersState((current) => ({
      ...current,
      markers: current.markers.map((marker) => (
        marker.id === id ? { ...marker, progress } : marker
      )),
    }));
  }, []);

  const removeSavedMarker = useCallback(async (id: number) => {
    const existingMarker = savedMarkersState.markers.find((marker) => marker.id === id);
    const photosToDelete = existingMarker?.photos ?? [];

    deleteSavedMarker(markerStorage, id);
    setSavedMarkersState((current) => ({
      ...current,
      markers: current.markers.filter((marker) => marker.id !== id),
      trips: current.trips.map((trip) => ({
        ...trip,
        markerIds: trip.markerIds.filter((markerId) => markerId !== id),
      })),
    }));

    try {
      await deletePlacePhotoFiles(photosToDelete);
    } catch (error) {
      throw createPhotoCleanupError('deleted', error);
    }
  }, [savedMarkersState.markers]);

  const createSavedList = useCallback((name: string): SavedListCategory => {
    const list = insertSavedList(
      markerStorage,
      name,
      LIST_CATEGORIES.map((category) => category.label)
    );

    setSavedMarkersState((current) => ({
      ...current,
      customLists: [...current.customLists, list],
    }));

    return list;
  }, []);

  const updateSavedListIcon = useCallback((listId: string, emoji: string | null) => {
    saveListIcon(markerStorage, listId, emoji);

    setSavedMarkersState((current) => {
      const listIconOverrides = { ...current.listIconOverrides };
      if (emoji) {
        listIconOverrides[listId] = emoji;
      } else {
        delete listIconOverrides[listId];
      }

      return { ...current, listIconOverrides };
    });
  }, []);

  const updateSavedListColor = useCallback((
    listId: string,
    colors: { color: string; bg: string } | null
  ) => {
    saveListColor(markerStorage, listId, colors);

    setSavedMarkersState((current) => {
      const listColorOverrides = { ...current.listColorOverrides };
      if (colors) {
        listColorOverrides[listId] = colors;
      } else {
        delete listColorOverrides[listId];
      }

      return { ...current, listColorOverrides };
    });
  }, []);

  const renameSavedList = useCallback((listId: string, name: string) => {
    const updatedList = renameList(
      markerStorage,
      {
        listId,
        name,
        reservedNames: LIST_CATEGORIES.map((category) => category.label),
      }
    );
    setSavedMarkersState((current) => ({
      ...current,
      customLists: current.customLists.map((list) => (
        list.id === listId ? updatedList : list
      )),
    }));
  }, []);

  const deleteSavedList = useCallback((listId: string) => {
    deleteList(markerStorage, listId);
    setSavedMarkersState((current) => ({
      ...current,
      customLists: current.customLists.filter((list) => list.id !== listId),
      listIconOverrides: Object.fromEntries(
        Object.entries(current.listIconOverrides).filter(([id]) => id !== listId)
      ),
      listColorOverrides: Object.fromEntries(
        Object.entries(current.listColorOverrides).filter(([id]) => id !== listId)
      ),
    }));
  }, []);

  const createTrip = useCallback((trip: { name: string; startDate: string; endDate: string }): SavedTrip => {
    const createdTrip = insertTrip(markerStorage, trip);
    setSavedMarkersState((current) => ({
      ...current,
      trips: [...current.trips, createdTrip],
    }));
    return createdTrip;
  }, []);

  const updateTripDetails = useCallback((
    id: number,
    trip: { name: string; startDate: string; endDate: string }
  ) => {
    const updated = updateTrip(markerStorage, id, trip);
    setSavedMarkersState((current) => ({
      ...current,
      trips: current.trips.map((savedTrip) => (
        savedTrip.id === id ? { ...savedTrip, ...updated } : savedTrip
      )),
    }));
  }, []);

  const deleteTrip = useCallback((id: number) => {
    removeTrip(markerStorage, id);
    setSavedMarkersState((current) => ({
      ...current,
      trips: current.trips.filter((trip) => trip.id !== id),
    }));
  }, []);

  const updateTripStops = useCallback((id: number, markerIds: number[]) => {
    const updatedMarkerIds = setTripStops(markerStorage, id, markerIds);
    setSavedMarkersState((current) => ({
      ...current,
      trips: current.trips.map((trip) => (
        trip.id === id ? { ...trip, markerIds: updatedMarkerIds } : trip
      )),
    }));
  }, []);

  const listCategories = useMemo<SavedListCategory[]>(
    () => [...LIST_CATEGORIES, ...savedMarkersState.customLists].map((category) => ({
      ...category,
      emoji: savedMarkersState.listIconOverrides[category.id] || null,
      ...(savedMarkersState.listColorOverrides[category.id] || {}),
    })),
    [
      savedMarkersState.customLists,
      savedMarkersState.listIconOverrides,
      savedMarkersState.listColorOverrides,
    ]
  );

  return {
    markers: savedMarkersState.markers,
    trips: savedMarkersState.trips,
    listCategories,
    loadError: savedMarkersState.loadError,
    addSavedMarker,
    createSavedList,
    renameSavedList,
    deleteSavedList,
    createTrip,
    updateTrip: updateTripDetails,
    deleteTrip,
    updateTripStops,
    updateSavedListIcon,
    updateSavedListColor,
    updateSavedMarker: updateExistingMarker,
    updateSavedMarkerPhotos: updateExistingMarkerPhotos,
    updateSavedMarkerProgress: updateExistingMarkerProgress,
    deleteSavedMarker: removeSavedMarker,
    reloadSavedMarkers,
  };
}
