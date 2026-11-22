import assert from 'node:assert/strict';
import test from 'node:test';
import {
  CUSTOM_LIST_PREFIX,
  isCustomListId,
  makeCustomListId,
  parseCustomListId,
} from '../src/constants/listIds.mjs';

test('creates and parses positive custom-list IDs', () => {
  const id = `${CUSTOM_LIST_PREFIX}12`;
  assert.equal(makeCustomListId(12), id);
  assert.equal(parseCustomListId(id), 12);
  assert.equal(isCustomListId(id), true);
});

test('rejects malformed or unsafe custom-list IDs', () => {
  for (const id of [
    `${CUSTOM_LIST_PREFIX}0`,
    `${CUSTOM_LIST_PREFIX}-1`,
    `${CUSTOM_LIST_PREFIX}01`,
    `${CUSTOM_LIST_PREFIX}x`,
    'favorites',
  ]) {
    assert.equal(parseCustomListId(id), null);
    assert.equal(isCustomListId(id), false);
  }
  assert.throws(() => makeCustomListId(0), RangeError);
  assert.throws(() => makeCustomListId(Number.MAX_SAFE_INTEGER + 1), RangeError);
});
