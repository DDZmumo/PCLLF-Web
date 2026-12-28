import { h, qs } from '../lib/dom.ts';
import { icon } from '../lib/icons.ts';

// The transparent area around both WPF windows is part of the recording.
// Some decoders accept VP9 but render its alpha channel as solid black.
function transparentCorner(film: HTMLVideoElement): boolean {
  const probe = document.createElement('canvas');
  probe.width = probe.height = 1;
  const ctx = probe.getContext('2d');
  if (!ctx) return false;
  ctx.drawImage(film, 0, 0, 1, 1, 0, 0, 1, 1);
  return ctx.getImageData(0, 0, 1, 1).data[3] === 0;
}

/** Only the visible launcher runs. Reuse its playback position when zooming. */
export function createWallpapers() {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  const toggle = h('button.motion-toggle', { type: 'button' });
  const clips = new Map<string, HTMLVideoElement>();
  let enabled = !motion.matches && !connection?.saveData;
  let suspended = false;
  let current: HTMLVideoElement | undefined;
  let active: HTMLElement | null = null;
  let request = 0;
  let supportsAlpha: boolean | undefined;

  function updateButton() {
    const label = enabled ? '暂停动态壁纸' : '播放动态壁纸';
    toggle.title = label;
    toggle.setAttribute('aria-label', label);
    toggle.replaceChildren(enabled ? h('i.pause-bars', { 'aria-hidden': true }) : icon('play', 16));
  }

  function sync() {
    const ticket = ++request;
    const film = current;
    updateButton();
    if (!active || !film || document.hidden || suspended || !enabled) {
      film?.pause();
      return;
    }
    if (film.parentElement !== active) active.append(film);
    if (!film.src || film.error) film.src = film.dataset.source!;
    film.play().then(() => {
      if (ticket !== request || !active) return;
      supportsAlpha ??= transparentCorner(film);
      if (!supportsAlpha) {
        hide();
        return;
      }
      active.classList.add('is-playing');
    }).catch(() => {
      // Autoplay may be blocked. Leave the poster in place and allow a manual start.
      if (ticket !== request) return;
      film.pause();
      enabled = false;
      updateButton();
    });
  }

  toggle.addEventListener('click', () => { enabled = !enabled; sync(); });
  motion.addEventListener('change', () => { enabled = !motion.matches && !connection?.saveData; sync(); });
  document.addEventListener('visibilitychange', sync);

  function hide() {
    request++;
    current?.pause();
    current?.remove();
    active?.classList.remove('is-playing');
    toggle.remove();
    active = null;
    current = undefined;
  }

  function show(host: HTMLElement, controls: HTMLElement, poster: HTMLImageElement) {
    if (supportsAlpha === false) return;
    const source = poster.src.replace(/\.webp$/, '.webm');
    if (active === host && current?.dataset.source === source) return;
    hide();
    let film = clips.get(source);
    if (!film) {
      film = h('video.wallpaper-loop', {
        muted: true, playsinline: true, loop: true, 'aria-hidden': true, 'data-source': source,
        preload: 'none', disablepictureinpicture: true, draggable: 'false',
      });
      if (!film.canPlayType('video/webm; codecs="vp9"')) return;
      film.muted = true;
      clips.set(source, film);
    }
    current = film;
    active = host;
    // Keep the paused frame in place when the user opens or closes the viewer.
    if (!enabled && supportsAlpha && film.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) {
      active.append(film);
      active.classList.add('is-playing');
    }
    controls.lastElementChild?.before(toggle);
    sync();
  }

  function zoom(dialog: HTMLDialogElement, restore: () => void) {
    show(dialog, qs(dialog, 'header'), qs(dialog, 'img'));
    dialog.addEventListener('close', restore, { once: true });
  }

  function suspend(value: boolean) {
    suspended = value;
    sync();
  }

  return { show, hide, zoom, suspend };
}
