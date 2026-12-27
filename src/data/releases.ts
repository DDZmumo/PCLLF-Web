/**
 * Release data baked in at build time. The download section refreshes these from the
 * GitHub API at runtime (see lib/releases-api.ts) and falls back to this snapshot when
 * the API is unreachable or rate limited.
 */
export const REPO = 'DDZmumo/PCL-Living-Fork';
export const CNB_REPO = 'ddzmumo/PCL-Living-Fork';

export type ReleaseChannel = 'stable' | 'preview';
export type AssetKind = 'exe' | 'zip' | 'sums';

export interface ReleaseAsset {
  kind: AssetKind;
  name: string;
  size: number;
}

export interface ReleaseInfo {
  channel: ReleaseChannel;
  tag: string;
  publishedAt: string;
  assets: ReleaseAsset[];
  /** Short highlights; curated for the baked-in tags, extracted from release notes otherwise. */
  highlights: string[];
}

export type DownloadSource = 'github' | 'cnb';

export function assetUrl(source: DownloadSource, tag: string, name: string): string {
  const file = encodeURIComponent(name);
  const ref = encodeURIComponent(tag);
  return source === 'cnb'
    ? `https://cnb.cool/${CNB_REPO}/-/releases/download/${ref}/${file}`
    : `https://github.com/${REPO}/releases/download/${ref}/${file}`;
}

export function releasePageUrl(source: DownloadSource, tag: string): string {
  return source === 'cnb'
    ? `https://cnb.cool/${CNB_REPO}/-/releases/tag/${encodeURIComponent(tag)}`
    : `https://github.com/${REPO}/releases/tag/${encodeURIComponent(tag)}`;
}

export const RELEASES: readonly ReleaseInfo[] = [
  {
    channel: 'stable',
    tag: 'v1.8.3',
    publishedAt: '2026-12-23T16:51:00Z',
    assets: [
      { kind: 'exe', name: 'PCL-Living-Fork-1.8.3.exe', size: 27176960 },
      { kind: 'zip', name: 'PCL-Living-Fork-1.8.3-win-x64.zip', size: 27106354 },
      { kind: 'sums', name: 'SHA256SUMS.txt', size: 192 },
    ],
    highlights: ['锁定模组、资源包和光影包，批量更新时自动跳过。', '复用已有的模组依赖信息，减少更新时的重复读盘。'],
  },
];
