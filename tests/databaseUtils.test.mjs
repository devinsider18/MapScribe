import assert from 'node:assert/strict';
import test from 'node:test';
import { withDatabaseError } from '../src/api/databaseUtils.mjs';

test('returns successful database operation values', () => {
  assert.equal(withDatabaseError('fetch a value', () => 42), 42);
});

test('preserves database operation errors for callers', () => {
  const failure = new Error('disk unavailable');
  const originalConsoleError = console.error;
  console.error = () => {};
  try {
    assert.throws(
      () => withDatabaseError('initialize database', () => {
        throw failure;
      }),
      (error) => error === failure
    );
  } finally {
    console.error = originalConsoleError;
  }
});
