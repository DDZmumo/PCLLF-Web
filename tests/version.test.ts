import { test } from 'node:test';
import assert from 'node:assert/strict';
import { compareVersions, parseVersion, stripTagPrefix } from '../src/lib/version.ts';

test('parseVersion understands stable and pre-release tags', () => {
  assert.deepEqual(parseVersion('v1.5.1'), { core: [1, 5, 1], pre: null });
  assert.deepEqual(parseVersion('1.6.0-pre-4'), { core: [1, 6, 0], pre: 4 });
  assert.equal(parseVersion('nightly'), null);
});

test('compareVersions orders by core version first', () => {
  assert.ok(compareVersions('v1.6.0-pre-1', 'v1.5.1') > 0);
  assert.ok(compareVersions('v1.4.10', 'v1.4.9') > 0);
  assert.equal(compareVersions('v1.5', 'v1.5.0'), 0);
});

test('a stable release outranks its own pre-releases', () => {
  assert.ok(compareVersions('v1.6.0', 'v1.6.0-pre-4') > 0);
  assert.ok(compareVersions('v1.6.0-pre-3', 'v1.6.0-pre-4') < 0);
});

test('stripTagPrefix drops only the leading v', () => {
  assert.equal(stripTagPrefix('v1.6.0-pre-4'), '1.6.0-pre-4');
  assert.equal(stripTagPrefix('1.5.1'), '1.5.1');
});
