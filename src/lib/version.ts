/** Release-version helpers matching the launcher's tag scheme: v1.6.0-pre-4, v1.5.1. */
export interface ParsedVersion {
  core: number[];
  /** Pre-release ordinal; null for a stable release. */
  pre: number | null;
}

export function parseVersion(tag: string): ParsedVersion | null {
  const match = /^v?(\d+(?:\.\d+)*)(?:-pre-(\d+))?$/i.exec(tag.trim());
  if (!match?.[1]) return null;
  return {
    core: match[1].split('.').map(Number),
    pre: match[2] === undefined ? null : Number(match[2]),
  };
}

/** Negative when a < b, positive when a > b. A stable release outranks its own pre-releases. */
export function compareVersions(a: string, b: string): number {
  const left = parseVersion(a);
  const right = parseVersion(b);
  if (!left || !right) return 0;
  const length = Math.max(left.core.length, right.core.length);
  for (let i = 0; i < length; i += 1) {
    const diff = (left.core[i] ?? 0) - (right.core[i] ?? 0);
    if (diff !== 0) return diff;
  }
  if (left.pre === right.pre) return 0;
  if (left.pre === null) return 1;
  if (right.pre === null) return -1;
  return left.pre - right.pre;
}

/** "v1.6.0-pre-4" → "1.6.0-pre-4" (release asset names drop the tag prefix). */
export function stripTagPrefix(tag: string): string {
  return tag.replace(/^v/i, '');
}
