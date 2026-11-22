import * as SQLite from 'expo-sqlite';
import { DEFAULT_LIST_TYPE } from '../constants/listCategories';
import { PLACE_PROGRESS } from '../constants/placeProgress.mjs';
import { parseCustomListId } from '../constants/listIds.mjs';
import {
  DOMAIN_ERRORS,
  EMPTY_LIST_DELETE_ERROR,
} from '../constants/messages.mjs';
import { withDatabaseError } from './databaseUtils.mjs';

/** @typedef {import('../types/domain').Coordinate} Coordinate */
/** @typedef {import('../types/domain').MarkerRow} MarkerRow */
/** @typedef {import('../types/domain').SavedListRow} SavedListRow */
/** @typedef {import('../types/domain').TripStopRow} TripStopRow */
/** @typedef {{ list_id: string, emoji: string }} ListIconOverride */
/** @typedef {{ list_id: string, color: string, bg: string }} ListColorOverride */

const db = SQLite.openDatabaseSync('mapscribe.db');

/** Initialize the SQLite schema and apply required migrations. */
export function initDatabase() {
  return withDatabaseError('initialize database', () => {
    db.execSync(`
      PRAGMA foreign_keys = ON;

      CREATE TABLE IF NOT EXISTS markers (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        latitude REAL NOT NULL,
        longitude REAL NOT NULL,
        title TEXT,
        listType TEXT DEFAULT '${DEFAULT_LIST_TYPE}',
        photos TEXT NOT NULL DEFAULT '[]',
        progress TEXT NOT NULL DEFAULT '${PLACE_PROGRESS.unvisited}',
        notes TEXT NOT NULL DEFAULT '',
        visitedAt TEXT
      );

      CREATE TABLE IF NOT EXISTS saved_lists (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL COLLATE NOCASE UNIQUE
      );

      CREATE TABLE IF NOT EXISTS list_icon_overrides (
        list_id TEXT PRIMARY KEY NOT NULL,
        emoji TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS list_color_overrides (
        list_id TEXT PRIMARY KEY NOT NULL,
        color TEXT NOT NULL,
        bg TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS trips (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        start_date TEXT NOT NULL,
        end_date TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS trip_stops (
        trip_id INTEGER NOT NULL,
        marker_id INTEGER NOT NULL,
        position INTEGER NOT NULL,
        PRIMARY KEY (trip_id, marker_id)
      );
    `);

    const columns = db.getAllSync('PRAGMA table_info(markers)');
    if (!columns.some((column) => column.name === 'listType')) {
      db.execSync(`ALTER TABLE markers ADD COLUMN listType TEXT DEFAULT '${DEFAULT_LIST_TYPE}';`);
    }
    if (!columns.some((column) => column.name === 'photos')) {
      db.execSync("ALTER TABLE markers ADD COLUMN photos TEXT NOT NULL DEFAULT '[]';");
    }
    if (!columns.some((column) => column.name === 'progress')) {
      db.execSync(
        `ALTER TABLE markers ADD COLUMN progress TEXT NOT NULL DEFAULT '${PLACE_PROGRESS.unvisited}';`
      );
    }
    if (!columns.some((column) => column.name === 'notes')) {
      db.execSync("ALTER TABLE markers ADD COLUMN notes TEXT NOT NULL DEFAULT '';");
    }
    if (!columns.some((column) => column.name === 'visitedAt')) {
      db.execSync('ALTER TABLE markers ADD COLUMN visitedAt TEXT;');
    }
  });
}

/** @returns {MarkerRow[]} */
export function getMarkers() {
  return withDatabaseError('fetch markers from database', () => (
    db.getAllSync('SELECT * FROM markers')
  ));
}

/**
 * @param {Omit<import('../types/domain').SavedMarker, 'id'>} marker
 * @returns {number}
 */
export function addMarkerToDb(marker) {
  return withDatabaseError('insert marker into database', () => {
    const result = db.runSync(
      'INSERT INTO markers (latitude, longitude, title, listType, notes, visitedAt) VALUES (?, ?, ?, ?, ?, ?);',
      [
        marker.coordinate.latitude,
        marker.coordinate.longitude,
        marker.title,
        marker.listType,
        marker.notes,
        marker.visitedAt,
      ]
    );
    return result.lastInsertRowId;
  });
}

/**
 * @param {import('../types/domain').SavedMarker} marker
 */
export function updateMarkerInDb(marker) {
  return withDatabaseError('update marker in database', () => {
    const result = db.runSync(
      'UPDATE markers SET latitude = ?, longitude = ?, title = ?, listType = ?, photos = ?, progress = ?, notes = ?, visitedAt = ? WHERE id = ?;',
      [
        marker.coordinate.latitude,
        marker.coordinate.longitude,
        marker.title,
        marker.listType,
        JSON.stringify(marker.photos),
        marker.progress,
        marker.notes,
        marker.visitedAt,
        marker.id,
      ]
    );
    if (result.changes === 0) throw new Error(`Saved place ${marker.id} was not found.`);
  });
}

/**
 * @param {number} id
 * @param {string[]} photos
 */
export function updateMarkerPhotosInDb(id, photos) {
  return withDatabaseError('update saved place photos', () => {
    const result = db.runSync(
      'UPDATE markers SET photos = ? WHERE id = ?;',
      [JSON.stringify(photos), id]
    );
    if (result.changes === 0) throw new Error(`Saved place ${id} was not found.`);
  });
}

/**
 * @param {number} id
 * @param {import('../types/domain').PlaceProgress} progress
 */
export function updateMarkerProgressInDb(id, progress) {
  return withDatabaseError('update saved place progress', () => {
    const result = db.runSync(
      'UPDATE markers SET progress = ? WHERE id = ?;',
      [progress, id]
    );
    if (result.changes === 0) throw new Error(`Saved place ${id} was not found.`);
  });
}

/** @param {number} id */
export function deleteMarkerFromDb(id) {
  return withDatabaseError('delete marker from database', () => {
    db.withTransactionSync(() => {
      db.runSync('DELETE FROM trip_stops WHERE marker_id = ?;', [id]);
      const result = db.runSync('DELETE FROM markers WHERE id = ?;', [id]);
      if (result.changes === 0) throw new Error(`Saved place ${id} was not found.`);
    });
  });
}

/** @returns {SavedListRow[]} */
export function getSavedLists() {
  return withDatabaseError('fetch saved lists from database', () => (
    db.getAllSync('SELECT id, name FROM saved_lists ORDER BY id;')
  ));
}

/** @param {string} name @returns {number} */
export function addSavedListToDb(name) {
  return withDatabaseError('insert saved list into database', () => {
    const result = db.runSync('INSERT INTO saved_lists (name) VALUES (?);', [name]);
    return result.lastInsertRowId;
  });
}

/**
 * @param {string} listId
 * @param {string} name
 */
export function renameSavedListInDb(listId, name) {
  return withDatabaseError('rename saved list', () => {
    const numericId = parseCustomListId(listId);
    if (numericId === null) throw new Error(`Saved list ${listId} was not found.`);
    const result = db.runSync(
      'UPDATE saved_lists SET name = ? WHERE id = ?;',
      [name, numericId]
    );
    if (result.changes === 0) throw new Error(`Saved list ${listId} was not found.`);
  });
}

/** @param {string} listId */
export function deleteEmptySavedListFromDb(listId) {
  return withDatabaseError('delete saved list', () => {
    const numericId = parseCustomListId(listId);
    if (numericId === null) throw new Error(`Saved list ${listId} was not found.`);
    const placeCount = db.getFirstSync(
      'SELECT COUNT(*) AS count FROM markers WHERE listType = ?;',
      [listId]
    );
    if (placeCount?.count > 0) {
      throw new Error(EMPTY_LIST_DELETE_ERROR);
    }

    db.withTransactionSync(() => {
      db.runSync('DELETE FROM list_icon_overrides WHERE list_id = ?;', [listId]);
      db.runSync('DELETE FROM list_color_overrides WHERE list_id = ?;', [listId]);
      const result = db.runSync('DELETE FROM saved_lists WHERE id = ?;', [numericId]);
      if (result.changes === 0) throw new Error(`Saved list ${listId} was not found.`);
    });
  });
}

/** @returns {TripStopRow[]} */
export function getTrips() {
  return withDatabaseError('fetch trips from database', () => db.getAllSync(`
      SELECT trips.id, trips.name, trips.start_date, trips.end_date,
             trip_stops.marker_id, trip_stops.position
      FROM trips
      LEFT JOIN trip_stops ON trip_stops.trip_id = trips.id
      ORDER BY trips.id, trip_stops.position;
    `));
}

/**
 * @param {string} name
 * @param {string} startDate
 * @param {string} endDate
 * @returns {number}
 */
export function addTripToDb(name, startDate, endDate) {
  return withDatabaseError('create trip', () => {
    const result = db.runSync(
      'INSERT INTO trips (name, start_date, end_date) VALUES (?, ?, ?);',
      [name, startDate, endDate]
    );
    return result.lastInsertRowId;
  });
}

/**
 * @param {number} tripId
 * @param {{ name: string, startDate: string, endDate: string }} trip
 */
export function updateTripInDb(tripId, trip) {
  return withDatabaseError('update trip', () => {
    const result = db.runSync(
      'UPDATE trips SET name = ?, start_date = ?, end_date = ? WHERE id = ?;',
      [trip.name, trip.startDate, trip.endDate, tripId]
    );
    if (result.changes === 0) throw new Error(`Trip ${tripId} was not found.`);
  });
}

/** @param {number} tripId */
export function deleteTripFromDb(tripId) {
  return withDatabaseError('delete trip', () => {
    db.withTransactionSync(() => {
      db.runSync('DELETE FROM trip_stops WHERE trip_id = ?;', [tripId]);
      const result = db.runSync('DELETE FROM trips WHERE id = ?;', [tripId]);
      if (result.changes === 0) throw new Error(`Trip ${tripId} was not found.`);
    });
  });
}

/**
 * @param {number} tripId
 * @param {number[]} markerIds
 */
export function replaceTripStopsInDb(tripId, markerIds) {
  if (new Set(markerIds).size !== markerIds.length) {
    throw new Error(DOMAIN_ERRORS.placeOnlyOnce);
  }
  if (!markerIds.every((markerId) => Number.isInteger(markerId) && markerId > 0)) {
    throw new Error(DOMAIN_ERRORS.tripStopsMustReferencePlaces);
  }
  return withDatabaseError('update trip stops', () => {
    db.withTransactionSync(() => {
      if (!db.getFirstSync('SELECT id FROM trips WHERE id = ?;', [tripId])) {
        throw new Error(`Trip ${tripId} was not found.`);
      }
      for (const markerId of markerIds) {
        if (!db.getFirstSync('SELECT id FROM markers WHERE id = ?;', [markerId])) {
          throw new Error(`Saved place ${markerId} was not found.`);
        }
      }
      db.runSync('DELETE FROM trip_stops WHERE trip_id = ?;', [tripId]);
      markerIds.forEach((markerId, position) => {
        db.runSync(
          'INSERT INTO trip_stops (trip_id, marker_id, position) VALUES (?, ?, ?);',
          [tripId, markerId, position]
        );
      });
    });
  });
}

/** @returns {ListIconOverride[]} */
export function getListIconOverrides() {
  return withDatabaseError('fetch saved list icons from database', () => (
    db.getAllSync('SELECT list_id, emoji FROM list_icon_overrides;')
  ));
}

/**
 * @param {string} listId
 * @param {string | null} emoji
 */
export function setListIconOverride(listId, emoji) {
  return withDatabaseError('update saved list icon in database', () => {
    if (emoji) {
      db.runSync(
        'INSERT INTO list_icon_overrides (list_id, emoji) VALUES (?, ?) ON CONFLICT(list_id) DO UPDATE SET emoji = excluded.emoji;',
        [listId, emoji]
      );
    } else {
      db.runSync('DELETE FROM list_icon_overrides WHERE list_id = ?;', [listId]);
    }
  });
}

/** @returns {ListColorOverride[]} */
export function getListColorOverrides() {
  return withDatabaseError('fetch saved list colors from database', () => (
    db.getAllSync('SELECT list_id, color, bg FROM list_color_overrides;')
  ));
}

/**
 * @param {string} listId
 * @param {{ color: string, bg: string } | null} colors
 */
export function setListColorOverride(listId, colors) {
  return withDatabaseError('update saved list color in database', () => {
    if (colors) {
      db.runSync(
        'INSERT INTO list_color_overrides (list_id, color, bg) VALUES (?, ?, ?) ON CONFLICT(list_id) DO UPDATE SET color = excluded.color, bg = excluded.bg;',
        [listId, colors.color, colors.bg]
      );
    } else {
      db.runSync('DELETE FROM list_color_overrides WHERE list_id = ?;', [listId]);
    }
  });
}