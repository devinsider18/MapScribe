import assert from 'node:assert/strict';
import test from 'node:test';
import {
  encodeMaterialIcon,
  getMaterialIconName,
} from '../src/constants/listIcons.mjs';

test('encodes and reads supported Material map icons', () => {
  assert.equal(getMaterialIconName(encodeMaterialIcon('map')), 'map');
  assert.equal(getMaterialIconName('material-icon:unknown'), null);
  assert.equal(getMaterialIconName('🌍'), null);
});
