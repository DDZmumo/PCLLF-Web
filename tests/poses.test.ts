import { test } from 'node:test';
import assert from 'node:assert/strict';
import { computePose, layerCentre } from '../src/launcher/poses.ts';
import { LAYERS } from '../src/data/layers.ts';

const desktop = { w: 1600, h: 900 };
const phone = { w: 390, h: 844 };

test('hero pose is assembled and fully visible', () => {
  const pose = computePose({ mode: 'hero', focus: 0 }, desktop);
  assert.equal(pose.explode, 0);
  assert.equal(pose.opacity, 1);
  assert.ok(pose.tx > 0, 'model sits right of the copy on desktop');
});

test('hero pose centres the model on compact screens', () => {
  const pose = computePose({ mode: 'hero', focus: 0 }, phone);
  assert.equal(pose.tx, 0);
  assert.ok(pose.scale * 1100 <= phone.w);
});

test('focus pose pivots on the focused layer and zooms past the overview', () => {
  // Arrange
  const overview = computePose({ mode: 'overview', focus: 0 }, desktop);
  // Act
  const focus = computePose({ mode: 'focus', focus: 2 }, desktop);
  // Assert
  const centre = layerCentre(2);
  assert.deepEqual([focus.px, focus.py, focus.pz], [centre.x, centre.y, centre.z]);
  assert.ok(focus.scale > overview.scale);
  assert.equal(focus.ghost, 1);
});

test('focus index is clamped to the layer list', () => {
  const pose = computePose({ mode: 'focus', focus: 99 }, desktop);
  assert.equal(pose.px, layerCentre(LAYERS.length - 1).x);
});

test('hidden pose keeps the previous camera but fades out', () => {
  const previous = computePose({ mode: 'focus', focus: 1 }, desktop);
  const hidden = computePose({ mode: 'hidden', focus: 0 }, desktop, previous);
  assert.equal(hidden.opacity, 0);
  assert.equal(hidden.rx, previous.rx);
  assert.ok(hidden.scale < previous.scale);
});

test('layers lift in stacking order', () => {
  const lifts = LAYERS.map((_, i) => layerCentre(i).z);
  assert.deepEqual([...lifts].sort((a, b) => a - b), lifts);
});
