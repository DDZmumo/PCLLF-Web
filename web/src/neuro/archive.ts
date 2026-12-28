import '../styles/archive.css';
import { h } from '../lib/dom.ts';
import { icon } from '../lib/icons.ts';
import { drawPostcard } from './postcard.ts';

export function createArchive(): HTMLDialogElement {
  const close = h('button.icon-btn', { type: 'button', 'aria-label': '关闭留言' }, icon('close'));
  const card = drawPostcard();
  const dialog = h('dialog.memory', { 'aria-labelledby': 'memory-heading' },
    h('header', {}, h('b', {}, '_neurosama'), h('span', {}, '[Filtered]'), close),
    h('div.memory-body', {},
      h('h2', { id: 'memory-heading' }, 'hello world!'),
      card,
      h('div.memory-chat', {},
        h('p', {}, h('b', {}, 'Neuro'), '我明明开的是单人世界。门口怎么多了一双靴子？'),
        h('p', {}, h('b', {}, 'Evil'), '小声点。我还在给你修屋顶。')),
      h('a.memory-save', { href: card.toDataURL('image/png'), download: 'hello-world-0427.png' },
        icon('download', 16), '保存纪念卡')),
    h('footer', {}, h('span', {}, 'PCLLF  /  FAN ARCHIVE'), h('span', {}, '非官方番外')));

  // The page underneath must not advance while reading the message.
  for (const event of ['keydown', 'wheel', 'touchstart', 'touchmove', 'touchend']) {
    dialog.addEventListener(event, (e) => e.stopPropagation());
  }
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
  document.body.append(dialog);
  return dialog;
}
