export interface SectionView {
  el: HTMLElement;
  /** Called when the section becomes active or its sub-step changes. */
  enter(sub: number, direction: 1 | -1): void;
  leave?(): void;
}

/** Navigation hooks every section may call (CTA buttons, list items). */
export interface Navigator {
  goTo(sectionId: string, sub?: number, item?: number): void;
}
