import { h } from '../lib/dom.ts';
import { icon } from '../lib/icons.ts';

const title = h('h2', { id: 'viewer-title' });
const close = h('button.icon-btn', { type: 'button', 'aria-label': '关闭预览' }, icon('close'));
const image = h('img');
const viewer = h('dialog.viewer', { 'aria-labelledby': 'viewer-title' }, h('header', {}, title, close), image);
document.body.append(viewer);

for (const event of ['keydown', 'wheel', 'touchstart', 'touchmove', 'touchend']) {
  viewer.addEventListener(event, (e) => e.stopPropagation());
}
close.addEventListener('click', () => viewer.close());
viewer.addEventListener('click', (event) => {
  if (event.target === viewer) viewer.close();
});

export function showPreview(src: string, label: string): HTMLDialogElement {
  title.textContent = label;
  image.src = src;
  image.alt = label;
  viewer.showModal();
  return viewer;
}
