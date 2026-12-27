import { test } from 'node:test';
import assert from 'node:assert/strict';
import { extractTitle, pickTimeline, type GitHubRelease } from '../src/lib/releases-api.ts';
import { TIMELINE, TIMELINE_LENGTH } from '../src/data/timeline.ts';

const release = (tag: string, body = ''): GitHubRelease => ({
  tag_name: tag,
  draft: false,
  prerelease: tag.includes('-pre-'),
  published_at: '2026-12-01T00:00:00Z',
  body,
  assets: [],
});

test('pickTimeline splits stable and pre-releases, five newest each', () => {
  // Arrange
  const tags = ['v1.4.1', 'v1.4.2', 'v1.4.3', 'v1.5.0', 'v1.5.1', 'v1.4.0', 'v1.4.2-pre-1', 'v1.4.2-pre-2'];
  const pre = ['v1.6.0-pre-1', 'v1.6.0-pre-2', 'v1.6.0-pre-3', 'v1.6.0-pre-4'];
  // Act
  const picked = pickTimeline([...tags, ...pre].map((t) => release(t)));
  // Assert
  assert.equal(picked.stable.length, TIMELINE_LENGTH);
  assert.deepEqual(
    picked.stable.map((e) => e.tag),
    ['v1.5.1', 'v1.5.0', 'v1.4.3', 'v1.4.2', 'v1.4.1'],
  );
  assert.deepEqual(
    picked.preview.map((e) => e.tag),
    ['v1.6.0-pre-4', 'v1.6.0-pre-3', 'v1.6.0-pre-2', 'v1.6.0-pre-1', 'v1.4.2-pre-2'],
  );
  assert.ok(picked.stable.every((e) => e.channel === 'stable'));
  assert.ok(picked.preview.every((e) => e.channel === 'preview'));
});

test('pickTimeline reuses curated wording for known tags', () => {
  const picked = pickTimeline([release(TIMELINE.preview[0]!.tag, '## 别的标题\n- 别的内容')]);
  assert.deepEqual(picked.preview[0], TIMELINE.preview[0]);
});

test('pickTimeline builds new entries from the release notes', () => {
  const picked = pickTimeline([release('v1.7.0', '## 皮肤库\n\n- **离线皮肤**：支持披风\n- 修复若干问题')]);
  const [entry] = picked.stable;
  assert.equal(entry?.title, '皮肤库');
  assert.deepEqual(entry?.points, ['离线皮肤：支持披风', '修复若干问题']);
});

test('a channel with nothing usable keeps its snapshot', () => {
  const picked = pickTimeline([release('v1.7.0'), { ...release('v1.7.0-pre-1'), draft: true }]);
  assert.deepEqual(picked.preview, TIMELINE.preview);
  assert.equal(picked.stable[0]?.tag, 'v1.7.0');
});

test('extractTitle returns the first heading or an empty string', () => {
  assert.equal(extractTitle('intro\n### 陶瓦联机\n- x'), '陶瓦联机');
  assert.equal(extractTitle('- only bullets'), '');
  assert.equal(extractTitle(null), '');
});
