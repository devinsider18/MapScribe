import * as FileSystem from 'expo-file-system/legacy';
import { PHOTO_LABELS } from '../constants/messages.mjs';

const PLACE_PHOTO_DIRECTORY = 'place-photos/';
const SUPPORTED_IMAGE_EXTENSIONS = new Set(['jpg', 'jpeg', 'png', 'webp', 'heic']);

export class PhotoCleanupError extends Error {
  /** @param {unknown} cause */
  constructor(cause) {
    super(PHOTO_LABELS.updatedCleanupFailure, { cause });
    this.name = 'PhotoCleanupError';
  }
}

export class PlaceDeletedWithOrphansError extends PhotoCleanupError {
  /** @param {unknown} cause */
  constructor(cause) {
    super(cause);
    this.message = PHOTO_LABELS.deletedCleanupFailure;
    this.name = 'PlaceDeletedWithOrphansError';
  }
}

/** @param {'updated' | 'deleted'} action @param {unknown} cause */
export function createPhotoCleanupError(action, cause) {
  return action === 'deleted'
    ? new PlaceDeletedWithOrphansError(cause)
    : new PhotoCleanupError(cause);
}

function getPhotoDirectory() {
  if (!FileSystem.documentDirectory) {
    throw new Error(PHOTO_LABELS.storageUnavailable);
  }

  return `${FileSystem.documentDirectory}${PLACE_PHOTO_DIRECTORY}`;
}

async function ensurePhotoDirectory() {
  const directory = getPhotoDirectory();
  const info = await FileSystem.getInfoAsync(directory);
  if (!info.exists) {
    await FileSystem.makeDirectoryAsync(directory, { intermediates: true });
  }
  return directory;
}

/**
 * @param {{ uri: string, fileName?: string | null }} asset
 * @param {number} placeId
 * @returns {Promise<string>}
 */
export async function copyPhotoToPlaceStorage(asset, placeId) {
  const directory = await ensurePhotoDirectory();
  const sourceName = asset.fileName || asset.uri;
  const extension = sourceName.match(/\.([a-zA-Z0-9]{1,5})(?:[?#].*)?$/)?.[1]?.toLowerCase();
  const safeExtension = extension && SUPPORTED_IMAGE_EXTENSIONS.has(extension)
    ? extension
    : 'jpg';
  const fileName = `place-${placeId}-${Date.now()}-${Math.random().toString(36).slice(2, 10)}.${safeExtension}`;
  const destination = `${directory}${fileName}`;

  await FileSystem.copyAsync({ from: asset.uri, to: destination });
  return destination;
}

/**
 * @param {string[]} photoUris
 * @returns {Promise<void>}
 */
export async function deletePlacePhotoFiles(photoUris) {
  if (!photoUris.length) return;

  const directory = getPhotoDirectory();
  const deletions = await Promise.allSettled(
    photoUris
      .filter((uri) => uri.startsWith(directory))
      .map((uri) => FileSystem.deleteAsync(uri, { idempotent: true }))
  );
  const failure = deletions.find((result) => result.status === 'rejected');
  if (failure) {
    throw new Error(PHOTO_LABELS.deleteFilesFailure, {
      cause: failure.reason,
    });
  }
}
