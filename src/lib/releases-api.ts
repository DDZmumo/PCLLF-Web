import { RELEASES, REPO, type AssetKind, type ReleaseAsset, type ReleaseInfo } from '../data/releases.ts';
import { TIMELINE, TIMELINE_LENGTH, type TimelineData, type TimelineEntry } from '../data/timeline.ts';
import { compareVersions, parseVersion, stripTagPrefix } from './version.ts';

/** The subset of the GitHub "list releases" payload the site reads. */
export interface GitHubRelease {
  tag_name: string;
  draft: boolean;
  prerelease: boolean;
  published_at: string | null;
  body?: string | null;
  assets: { name: string; size: number }[];
}

const CACHE_KEY = 'pcllf.releases.v5';
const CACHE_TTL_MS = 10 * 60 * 1000;

export function classifyAsset(name: string, tag: string): AssetKind | null {
  const version = stripTagPrefix(tag);
  if (name === `PCL-Living-Fork-${version}.exe`) return 'exe';
  if (name === `PCL-Living-Fork-${version}-win-x64.zip`) return 'zip';
  if (name === 'SHA256SUMS.txt') return 'sums';
  return null;
}

/** Pulls up to `limit` short bullet points out of a Markdown release body. */
export function extractHighlights(body: string | null | undefined, limit = 2, maxLength = 24): string[] {
  if (!body) return [];
  return body
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => /^[-*]\s+/.test(line))
    .map((line) =>
      line
        .replace(/^[-*]\s+/, '')
        .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
        .replace(/[*_`]/g, '')
        .replace(/\s*#\d+\s*$/, '')
        .trim(),
    )
    .filter(Boolean)
    .slice(0, limit)
    .map((text) => (text.length > maxLength ? `${text.slice(0, maxLength - 1)}…` : text));
}

function toReleaseInfo(release: GitHubRelease, channel: ReleaseInfo['channel']): ReleaseInfo | null {
  const assets: ReleaseAsset[] = release.assets.flatMap((asset) => {
    const kind = classifyAsset(asset.name, release.tag_name);
    return kind ? [{ kind, name: asset.name, size: asset.size }] : [];
  });
  if (!assets.some((asset) => asset.kind === 'exe' || asset.kind === 'zip')) return null;
  const baked = RELEASES.find((r) => r.tag === release.tag_name);
  return {
    channel,
    tag: release.tag_name,
    publishedAt: release.published_at ?? baked?.publishedAt ?? '',
    assets,
    highlights: baked?.highlights ?? extractHighlights(release.body),
  };
}

/**
 * Picks the newest stable release and, when it is newer than that stable, the newest pre-release.
 * Returns the baked-in snapshot when the payload has nothing usable.
 */
export function pickReleases(payload: readonly GitHubRelease[]): ReleaseInfo[] {
  const usable = payload.filter((r) => !r.draft && parseVersion(r.tag_name));
  const newest = (list: GitHubRelease[]) => [...list].sort((a, b) => compareVersions(b.tag_name, a.tag_name))[0];
  const stableRaw = newest(usable.filter((r) => !r.prerelease));
  const previewRaw = newest(usable.filter((r) => r.prerelease));
  const stable = stableRaw ? toReleaseInfo(stableRaw, 'stable') : null;
  if (!stable) return [...RELEASES];
  const preview =
    previewRaw && compareVersions(previewRaw.tag_name, stable.tag) > 0 ? toReleaseInfo(previewRaw, 'preview') : null;
  return preview ? [stable, preview] : [stable];
}

/** First Markdown heading of a release body: "## 主要更新" → "主要更新". */
export function extractTitle(body: string | null | undefined): string {
  const heading = body?.split(/\r?\n/).find((line) => /^#{1,4}\s+\S/.test(line.trim()));
  return heading ? heading.trim().replace(/^#+\s+/, '') : '';
}

function toTimelineEntry(release: GitHubRelease): TimelineEntry {
  const known = [...TIMELINE.stable, ...TIMELINE.preview].find((entry) => entry.tag === release.tag_name);
  if (known) return known;
  const points = extractHighlights(release.body, 2, 16);
  return {
    tag: release.tag_name,
    channel: release.prerelease ? 'preview' : 'stable',
    publishedAt: release.published_at ?? '',
    title: extractTitle(release.body) || points[0] || stripTagPrefix(release.tag_name),
    points,
  };
}

/**
 * The newest `limit` releases of each channel, newest first. Known tags keep their curated
 * wording; new tags take the first heading and bullets of their release notes.
 * A channel with nothing usable keeps its snapshot.
 */
export function pickTimeline(payload: readonly GitHubRelease[], limit = TIMELINE_LENGTH): TimelineData {
  const usable = payload
    .filter((r) => !r.draft && parseVersion(r.tag_name))
    .sort((a, b) => compareVersions(b.tag_name, a.tag_name));
  const line = (prerelease: boolean) => usable.filter((r) => r.prerelease === prerelease).slice(0, limit).map(toTimelineEntry);
  const stable = line(false);
  const preview = line(true);
  return {
    stable: stable.length ? stable : [...TIMELINE.stable],
    preview: preview.length ? preview : [...TIMELINE.preview],
  };
}

export interface LiveReleaseData {
  releases: ReleaseInfo[];
  timeline: TimelineData;
}

interface CachedPayload extends LiveReleaseData {
  at: number;
}

function readCache(): LiveReleaseData | null {
  try {
    const raw = sessionStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const cached = JSON.parse(raw) as CachedPayload;
    return Date.now() - cached.at < CACHE_TTL_MS ? { releases: cached.releases, timeline: cached.timeline } : null;
  } catch {
    return null;
  }
}

function writeCache(data: LiveReleaseData): void {
  try {
    sessionStorage.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), ...data } satisfies CachedPayload));
  } catch {
    // Storage can be unavailable (private mode, file://); the snapshot still works.
  }
}

async function requestLiveData(): Promise<LiveReleaseData | null> {
  const cached = readCache();
  if (cached) return cached;
  try {
    // The production host caches this fixed public feed for ten minutes.
    const url = location.hostname === 'pcllf.ddzmumo.top'
      ? '/releases.json'
      : `https://api.github.com/repos/${REPO}/releases?per_page=20`;
    const response = await fetch(url, {
      headers: { Accept: 'application/vnd.github+json' },
    });
    if (!response.ok) return null;
    const payload = (await response.json()) as GitHubRelease[];
    const data = { releases: pickReleases(payload), timeline: pickTimeline(payload) };
    writeCache(data);
    return data;
  } catch (error) {
    console.warn('[pcllf] release refresh failed, using the bundled snapshot', error);
    return null;
  }
}

let shared: Promise<LiveReleaseData | null> | null = null;

/** One request shared by every section; resolves to null when it cannot improve on the snapshot. */
export function fetchLiveReleaseData(): Promise<LiveReleaseData | null> {
  shared ??= requestLiveData();
  return shared;
}
