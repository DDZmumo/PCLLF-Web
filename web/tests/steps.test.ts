import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { clampStep, flattenSteps, parseStepHash, stepHash, stepIndex } from '../src/core/steps.ts';
import { CHAPTERS } from '../src/data/features.ts';
import { DETAILS, SECTIONS } from '../src/data/site.ts';
import { PANEL_SHOTS, SHOTS, WALL_ROWS } from '../src/data/tour.ts';

test('the wallpaper wall has one complete set of WPF windows per seven-column loop', () => {
  assert.equal(SHOTS[5].id, 'wall');
  assert.equal(WALL_ROWS[0][3], 'workbench');
  assert.equal(new Set(WALL_ROWS.flat()).size, 28);
  for (const row of WALL_ROWS) {
    assert.equal(row.length, 7);
    for (const id of row) {
      const directory = id === 'workbench' ? 'img' : 'wpf';
      assert.ok(existsSync(new URL(`../public/${directory}/${id}.webp`, import.meta.url)), id);
    }
  }
});

test('every tour panel has native captures and opens exactly one matching feature', () => {
  const items = CHAPTERS.flatMap((chapter) => chapter.items);
  const checkAsset = (path: string) => assert.ok(existsSync(new URL(`../public/${path}`, import.meta.url)), path);
  for (const item of items) checkAsset(item.image);
  for (const shot of PANEL_SHOTS) {
    checkAsset(`wpf/${shot.file}.webp`);
    if ('from' in shot) checkAsset(`wpf/${shot.from}.webp`);
    const matches = items.filter((item) => item.scenes?.includes(shot.id));
    assert.equal(matches.length, 1, shot.id);
  }
  assert.deepEqual(SHOTS.slice(13, 16).map((shot) => shot.title), ['分组收藏夹', '模组星图', '独立游戏日志']);
});

test('the last tour shot leads directly to updates and detail links stay independent', () => {
  const route = flattenSteps(SECTIONS).map((ref) => stepHash(ref, SECTIONS));
  assert.equal(route.length, SHOTS.length + 3);
  assert.deepEqual(route.slice(-3), [`#tour/${SHOTS.length}`, '#timeline', '#download']);
  for (const hash of ['#anatomy/4', '#features/5']) {
    assert.equal(parseStepHash(hash, SECTIONS), null);
    assert.equal(stepHash(parseStepHash(hash, DETAILS)!, DETAILS), hash);
  }
});

const sections = [
  { id: 'hero', steps: 1 },
  { id: 'anatomy', steps: 3 },
  { id: 'download', steps: 1 },
];

test('flattenSteps expands every sub-step in order', () => {
  // Arrange & Act
  const steps = flattenSteps(sections);
  // Assert
  assert.deepEqual(steps, [
    { section: 0, sub: 0 },
    { section: 1, sub: 0 },
    { section: 1, sub: 1 },
    { section: 1, sub: 2 },
    { section: 2, sub: 0 },
  ]);
});

test('flattenSteps treats a zero-step section as one step', () => {
  const steps = flattenSteps([{ id: 'x', steps: 0 }]);
  assert.equal(steps.length, 1);
});

test('stepIndex falls back to the first sub-step of a section', () => {
  const steps = flattenSteps(sections);
  assert.equal(stepIndex(steps, 1, 2), 3);
  assert.equal(stepIndex(steps, 1, 9), 1);
  assert.equal(stepIndex(steps, 2), 4);
});

test('clampStep keeps indices inside the list', () => {
  assert.equal(clampStep(-3, 5), 0);
  assert.equal(clampStep(9, 5), 4);
  assert.equal(clampStep(2.7, 5), 2);
  assert.equal(clampStep(1, 0), 0);
});

test('parseStepHash reads 1-based sub-steps and clamps them', () => {
  assert.deepEqual(parseStepHash('#anatomy/2', sections), { section: 1, sub: 1 });
  assert.deepEqual(parseStepHash('#anatomy/99', sections), { section: 1, sub: 2 });
  assert.deepEqual(parseStepHash('#/download', sections), { section: 2, sub: 0 });
  assert.equal(parseStepHash('#nowhere', sections), null);
  assert.equal(parseStepHash('', sections), null);
});

test('stepHash round-trips through parseStepHash', () => {
  for (const ref of flattenSteps(sections)) {
    assert.deepEqual(parseStepHash(stepHash(ref, sections), sections), ref);
  }
});
