import { test } from 'node:test';
import assert from 'node:assert/strict';
import { classifyAsset, extractHighlights, pickReleases, type GitHubRelease } from '../src/lib/releases-api.ts';
import { assetUrl, releasePageUrl, RELEASES } from '../src/data/releases.ts';

const release = (tag: string, prerelease: boolean, extra: Partial<GitHubRelease> = {}): GitHubRelease => {
  const version = tag.replace(/^v/, '');
  return {
    tag_name: tag,
    draft: false,
    prerelease,
    published_at: '2026-11-20T00:00:00Z',
    body: '## 更新\n\n- **第一项**：说明 [#12](https://example.com)\n- 第二项\n',
    assets: [
      { name: `PCL-Living-Fork-${version}.exe`, size: 100 },
      { name: `PCL-Living-Fork-${version}-win-x64.zip`, size: 80 },
      { name: 'SHA256SUMS.txt', size: 2 },
      { name: 'LivingPCL.Native.exe', size: 1 },
    ],
    ...extra,
  };
};

test('classifyAsset accepts only the public asset names', () => {
  assert.equal(classifyAsset('PCL-Living-Fork-1.5.1.exe', 'v1.5.1'), 'exe');
  assert.equal(classifyAsset('PCL-Living-Fork-1.5.1-win-x64.zip', 'v1.5.1'), 'zip');
  assert.equal(classifyAsset('SHA256SUMS.txt', 'v1.5.1'), 'sums');
  assert.equal(classifyAsset('PCL-Living-Fork-1.5.0.exe', 'v1.5.1'), null);
  assert.equal(classifyAsset('LivingPCL.Slim.exe', 'v1.5.1'), null);
});

test('pickReleases returns the newest stable and a newer pre-release', () => {
  // Arrange
  const payload = [
    release('v1.6.0-pre-5', true),
    release('v1.5.2', false),
    release('v1.5.1', false),
    release('v1.6.0-pre-4', true),
  ];
  // Act
  const picked = pickReleases(payload);
  // Assert
  assert.deepEqual(
    picked.map((r) => [r.channel, r.tag]),
    [
      ['stable', 'v1.5.2'],
      ['preview', 'v1.6.0-pre-5'],
    ],
  );
  assert.equal(picked[0]?.assets.length, 3);
});

test('Neurosama uses its own download page and never replaces a regular release', () => {
  const picked = pickReleases([release('neuro-v1.0', false), release('v1.8.4', false)]);
  assert.deepEqual(picked.map((r) => r.tag), ['v1.8.4']);
});

test('pickReleases hides a pre-release that is older than the stable release', () => {
  const picked = pickReleases([release('v1.6.0', false), release('v1.6.0-pre-4', true)]);
  assert.deepEqual(
    picked.map((r) => r.tag),
    ['v1.6.0'],
  );
});

test('pickReleases ignores drafts and falls back to the snapshot when nothing is usable', () => {
  assert.deepEqual(pickReleases([release('v9.0.0', false, { draft: true })]), [...RELEASES]);
  assert.deepEqual(pickReleases([]), [...RELEASES]);
});

test('pickReleases keeps curated highlights for known tags and extracts them for new ones', () => {
  const [stable] = pickReleases([release(RELEASES[0]!.tag, false)]);
  assert.deepEqual(stable?.highlights, RELEASES[0]?.highlights);
  const [fresh] = pickReleases([release('v1.7.0', false)]);
  assert.deepEqual(fresh?.highlights, ['第一项：说明', '第二项']);
});

test('extractHighlights truncates long bullets', () => {
  const [line] = extractHighlights(`- ${'长'.repeat(80)}`, 1, 10);
  assert.equal(line, `${'长'.repeat(9)}…`);
});

test('assetUrl builds GitHub and CNB download links', () => {
  assert.equal(
    assetUrl('github', 'v1.5.1', 'PCL-Living-Fork-1.5.1.exe'),
    'https://github.com/DDZmumo/PCL-Living-Fork/releases/download/v1.5.1/PCL-Living-Fork-1.5.1.exe',
  );
  assert.equal(
    assetUrl('cnb', 'v1.5.1', 'SHA256SUMS.txt'),
    'https://cnb.cool/ddzmumo/PCL-Living-Fork/-/releases/download/v1.5.1/SHA256SUMS.txt',
  );
});

test('releasePageUrl points at the tag page on both sources', () => {
  assert.equal(releasePageUrl('cnb', 'v1.5.1'), 'https://cnb.cool/ddzmumo/PCL-Living-Fork/-/releases/tag/v1.5.1');
  assert.equal(releasePageUrl('github', 'v1.5.1'), 'https://github.com/DDZmumo/PCL-Living-Fork/releases/tag/v1.5.1');
});
