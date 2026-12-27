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
    tag: 'v1.8.4',
    publishedAt: '2026-12-27T09:30:00Z',
    assets: [
      { kind: 'exe', name: 'PCL-Living-Fork-1.8.4.exe', size: 27931136 },
      { kind: 'zip', name: 'PCL-Living-Fork-1.8.4-win-x64.zip', size: 27860348 },
      { kind: 'sums', name: 'SHA256SUMS.txt', size: 192 },
    ],
    highlights: ['为每个实例固定登录方式，用模组星图查看依赖。', '支持分组收藏夹和 LivingAgent 依赖修复。'],
  },
];
