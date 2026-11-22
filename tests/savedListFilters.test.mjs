import assert from 'node:assert/strict';
import test from 'node:test';
import {
  getVisibleSavedListCategories,
  placeMatchesSavedListFilters,
} from '../src/models/savedListFilters.mjs';
import { MAP_FILTER_ALL } from '../src/constants/mapConfig.js';
import { makeCustomListId } from '../src/constants/listIds.mjs';

test('filters places by list, progress, and normalized search text', () => {
  const place = {
    title: 'Coffee Museum',
    notes: 'Quiet courtyard',
    listType: makeCustomListId(1),
    progress: 'visited',
  };
  assert.equal(placeMatchesSavedListFilters({
    place,
    filters: { listType: makeCustomListId(1), progress: 'visited' },
    query: 'COURTYARD',
  }), true);
  assert.equal(placeMatchesSavedListFilters({
    place,
    filters: { listType: MAP_FILTER_ALL, progress: 'planned' },
    query: '',
  }), false);
});

test('returns only categories containing places that match the active filters', () => {
  const places = [
    { title: 'Museum', notes: '', listType: 'want_to_go', progress: 'planned' },
  ];
  const categories = [
    { id: 'want_to_go' },
    { id: 'visited' },
  ];

  assert.deepEqual(
    getVisibleSavedListCategories({
      places,
      categories,
      filters: { listType: 'want_to_go', progress: 'planned' },
      query: '',
    }),
    [{ id: 'want_to_go' }]
  );
});
