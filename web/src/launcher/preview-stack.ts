import { h } from '../lib/dom.ts';
import { asset } from './mockup.ts';

export function createWindowStack(appearances: readonly { image: string; label: string }[]) {
  let current = 0;
  const windows = appearances.map(({ image, label }) =>
    h('img', { src: asset(image), alt: label, draggable: 'false', decoding: 'async' }),
  );
  const preview = h('div.hero-preview', {}, ...windows);
  const choices = appearances.map(({ label }, i) => {
    const button = h('button', { type: 'button' }, label);
    button.addEventListener('click', () => select(i));
    return button;
  });

  function select(selected: number): void {
    current = selected;
    windows.forEach((img, i) => {
      const position = (i - selected + windows.length) % windows.length;
      img.dataset.position = ['front', 'right', 'left'][position];
      img.setAttribute('aria-hidden', String(i !== selected));
      choices[i]?.setAttribute('aria-pressed', String(i === selected));
    });
  }
  select(0);

  const selector = h('div.hero-choices.pe.rise', { role: 'group', 'aria-label': '预览启动器界面' }, ...choices);
  return { preview, selector, get current() { return current; } };
}
