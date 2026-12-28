import { h } from '../lib/dom.ts';

export function installReceiver(mark: HTMLElement, selector: HTMLElement, suspend: (value: boolean) => void) {
  const trigger = h('button.receiver-key', {
    type: 'button', 'aria-label': '双子的隐藏留言', 'aria-haspopup': 'dialog',
  }, '&');
  mark.replaceWith(trigger);

  // Greeting both twins gives a visual hint, but the ampersand always opens the card.
  const heard = new Set<string>();
  function listen(event: MouseEvent) {
    const twin = event.target instanceof Element ? event.target.closest<HTMLElement>('[data-mascot]') : null;
    if (!twin?.dataset.mascot) return;
    heard.add(twin.dataset.mascot);
    if (heard.size !== 2) return;
    selector.removeEventListener('click', listen);
    trigger.textContent = '_';
    trigger.classList.add('revealed');
  }
  selector.addEventListener('click', listen);

  let panel: HTMLDialogElement | undefined;
  trigger.addEventListener('click', async () => {
    if (trigger.hasAttribute('aria-busy') || panel?.open) return;
    trigger.setAttribute('aria-busy', 'true');
    try {
      if (!panel) {
        const { createArchive } = await import('./archive.ts');
        panel = createArchive();
        panel.addEventListener('close', () => suspend(false));
      }
      if (trigger.closest('[inert]')) return;
      panel.showModal();
      suspend(true);
    } catch {
      trigger.title = '信号中断，请重试。';
    } finally {
      trigger.removeAttribute('aria-busy');
    }
  });
}
