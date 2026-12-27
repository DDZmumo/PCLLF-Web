import { test } from 'node:test';
import assert from 'node:assert/strict';
import { formatBytes, formatDate, pad2 } from '../src/lib/format.ts';

test('formatBytes picks a readable unit', () => {
  assert.equal(formatBytes(192), '192 B');
  assert.equal(formatBytes(17125888), '16.3 MB');
  assert.equal(formatBytes(10356400), '9.9 MB');
  assert.equal(formatBytes(1536), '1.5 KB');
});

test('formatBytes rejects invalid input', () => {
  assert.equal(formatBytes(-1), '—');
  assert.equal(formatBytes(Number.NaN), '—');
});

test('formatDate returns a calendar date or empty string', () => {
  assert.match(formatDate('2026-11-18T11:29:33Z'), /^2026-11-1[89]$/);
  assert.equal(formatDate('not a date'), '');
});

test('pad2 zero-pads single digits', () => {
  assert.equal(pad2(3), '03');
  assert.equal(pad2(12), '12');
});
