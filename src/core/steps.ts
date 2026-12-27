/**
 * Main navigation flattens the tour into scroll stops. The detail views use
 * the same hash format but live outside the main sequence.
 * Every wheel tick / swipe / arrow key moves exactly one step along this flattened list.
 */
export interface SectionMeta {
  id: string;
  /** Number of sub-steps inside the section (at least 1). */
  steps: number;
}

export interface StepRef {
  section: number;
  sub: number;
}

export function flattenSteps(sections: readonly SectionMeta[]): StepRef[] {
  return sections.flatMap((meta, section) =>
    Array.from({ length: Math.max(1, meta.steps) }, (_, sub) => ({ section, sub })),
  );
}

export function stepIndex(steps: readonly StepRef[], section: number, sub = 0): number {
  const exact = steps.findIndex((s) => s.section === section && s.sub === sub);
  if (exact >= 0) return exact;
  return steps.findIndex((s) => s.section === section);
}

export function clampStep(index: number, count: number): number {
  if (count <= 0) return 0;
  return Math.min(count - 1, Math.max(0, Math.trunc(index)));
}

/** "#anatomy/3" → { section, sub } (sub is 1-based in the URL for readability). */
export function parseStepHash(hash: string, sections: readonly SectionMeta[]): StepRef | null {
  const [id, rawSub] = hash.replace(/^#\/?/, '').split('/');
  if (!id) return null;
  const section = sections.findIndex((meta) => meta.id === id);
  if (section < 0) return null;
  const meta = sections[section];
  const parsed = Number.parseInt(rawSub ?? '1', 10);
  const sub = Number.isFinite(parsed) ? Math.min(Math.max(parsed, 1), meta?.steps ?? 1) - 1 : 0;
  return { section, sub };
}

export function stepHash(ref: StepRef, sections: readonly SectionMeta[]): string {
  const meta = sections[ref.section];
  if (!meta) return '';
  return meta.steps > 1 && ref.sub > 0 ? `#${meta.id}/${ref.sub + 1}` : `#${meta.id}`;
}
