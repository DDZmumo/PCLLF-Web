import { h } from '../lib/dom.ts';
import { pad2 } from '../lib/format.ts';
import { LINKS, type SectionInfo } from '../data/site.ts';
import { stepIndex, type StepRef } from './steps.ts';

/** Both editions use the same navigation, progress scale and filing link. */
export function createChrome(
  sections: readonly SectionInfo[],
  steps: readonly StepRef[],
  sectionLabel: HTMLElement,
  go: (index: number) => void,
  edition = 'PCL LIVING FORK',
  mark = 'LF',
) {
  const navButtons = sections.map((section, i) => {
    const button = h(
      'button.nav-item',
      { type: 'button', 'aria-label': `${pad2(i)} ${section.label}` },
      h('span.nav-num', {}, pad2(i)),
      h('span.nav-label', {}, section.label),
    );
    button.addEventListener('click', () => go(stepIndex(steps, i)));
    return button;
  });
  const progress = h('i.bottom-progress');
  const icpNumber = import.meta.env.VITE_ICP_NUMBER?.trim();
  const bottom = h(
    'footer.bottombar',
    {},
    h('span.bottom-meta', {}, edition, h('b', {}, mark)),
    h('nav.bottom-nav', { 'aria-label': '页面分段' }, ...navButtons),
    icpNumber ? h('a.bottom-right.beian', { href: LINKS.beian, target: '_blank', rel: 'noopener' }, icpNumber) : null,
    progress,
  );

  const ticks = steps.map((step, i) => {
    const tick = h('button.ruler-tick', {
      type: 'button',
      'aria-label': `第 ${i + 1} 步`,
      'data-first': step.sub === 0 ? '' : null,
      tabindex: -1,
    });
    tick.addEventListener('click', () => go(i));
    return tick;
  });
  const ruler = h('div.ruler', { 'aria-hidden': 'true' }, ...ticks);

  function update(index: number): void {
    const ref = steps[index];
    if (!ref) return;
    const meta = sections[ref.section];
    document.body.dataset.section = meta?.id ?? '';
    sectionLabel.textContent = meta ? `${pad2(ref.section)} ${meta.label} · ${meta.en}` : '';
    navButtons.forEach((b, i) => {
      b.classList.toggle('is-active', i === ref.section);
      b.setAttribute('aria-current', i === ref.section ? 'true' : 'false');
    });
    ticks.forEach((t, i) => {
      t.classList.toggle('is-active', i === index);
      t.classList.toggle('is-section', steps[i]?.section === ref.section);
    });
    progress.style.transform = `scaleX(${((index + 1) / steps.length).toFixed(4)})`;
  }

  return { bottom, ruler, update };
}
