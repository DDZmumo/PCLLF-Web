import './styles/base.css';
import './styles/chrome.css';
import './styles/model.css';
import './styles/sections.css';
import './styles/preview.css';
import './styles/download.css';
import './styles/neuro.css';

import { createChrome } from './core/chrome.ts';
import { Pager } from './core/pager.ts';
import { flattenSteps, parseStepHash, stepHash, stepIndex } from './core/steps.ts';
import { LauncherModel } from './launcher/model.ts';
import { createWindowStack } from './launcher/preview-stack.ts';
import { h, qs, stagger } from './lib/dom.ts';
import { icon, type IconName } from './lib/icons.ts';
import { showPreview } from './sections/preview.ts';
import { createWallpapers } from './sections/wallpaper.ts';
import { installReceiver } from './neuro/receiver.ts';

const sections = [
  { id: 'home', label: '序章', en: 'Prologue', steps: 1 },
  { id: 'presets', label: '壁纸', en: 'Wallpapers', steps: 2 },
  { id: 'music', label: '音乐', en: 'Neuro Music', steps: 2 },
  { id: 'guide', label: '引导', en: 'First launch', steps: 1 },
  { id: 'download', label: '下载', en: 'Download', steps: 1 },
];
const app = qs(document, '#app');
const palettes = app.querySelectorAll<HTMLButtonElement>('.twin-palette button');
const outline = qs(app, '.hero-outline');
for (const button of palettes) {
  button.addEventListener('click', () => {
    const twin = button.dataset.twin ?? 'neuro';
    document.documentElement.dataset.twin = twin;
    outline.textContent = twin.toUpperCase();
    for (const item of palettes) item.setAttribute('aria-pressed', String(item === button));
  });
}
const steps = flattenSteps(sections);
const pager = new Pager({ count: steps.length, onChange: (index) => apply(index) });
const chrome = createChrome(sections, steps, qs(app, '.top-section'), (i) => pager.go(i), 'NEURO × EVIL', 'SP');
app.append(chrome.bottom, chrome.ruler);

const stack = createWindowStack([
  { image: '../neuro-assets/composition.webp', label: '你的构成' },
  { image: '../neuro-assets/machine-love.webp', label: 'Machine Love' },
]);

function companion(twin: 'Neuro' | 'Evil', response: string) {
  const label = '戳戳 ' + twin;
  const button = h('button.mascot', {
    type: 'button', 'aria-label': label, title: label, 'data-mascot': twin,
  }, h('span', { 'aria-hidden': true }, response));
  let reset: number;
  button.addEventListener('click', () => {
    window.clearTimeout(reset);
    button.classList.add('reacting');
    reset = window.setTimeout(() => button.classList.remove('reacting'), 1800);
  });
  return button;
}

const homeButtons = h('div.wallpaper-choices', {}, ...stack.selector.children);
stack.selector.replaceChildren(companion('Neuro', 'heart heart heart'), homeButtons, companion('Evil', 'Tutel!'));
const wallpapers = createWallpapers();
const presets = qs(app, '[data-page="presets"]');
const presetButtons = qs(presets, '.switch');
function syncWallpapers() {
  const ref = steps[pager.index];
  if (ref?.section === 0) {
    wallpapers.show(stack.preview, homeButtons, qs(stack.preview, 'img[data-position="front"]'));
  } else if (ref?.section === 1) {
    const shot = qs(presets, '.shot[data-state="active"]');
    wallpapers.show(shot, presetButtons, qs(shot, 'img'));
  } else {
    wallpapers.hide();
  }
}
homeButtons.addEventListener('click', syncWallpapers);
qs(app, '.section-hero').append(stack.selector);
installReceiver(qs(app, '.twin-logos > span'), stack.selector, wallpapers.suspend);
const model = new LauncherModel(qs(app, '.stage-host'), stack.preview, {
  onActivate: () => pager.go(stepIndex(steps, 1, stack.current)),
});
window.addEventListener('resize', () => model.resize());

for (const slot of app.querySelectorAll<HTMLElement>('[data-icon]')) {
  slot.append(icon(slot.dataset.icon as IconName, slot.dataset.icon === 'external' ? 13 : 17));
}

const pages = sections.map(({ id }, i) => {
  const el = qs(app, `[data-page="${id}"]`);
  stagger(el.querySelectorAll('.rise'));
  const buttons = [...el.querySelectorAll<HTMLButtonElement>('.switch button')];
  const shots = [...el.querySelectorAll<HTMLAnchorElement>('.shot')];
  const notes = [...el.querySelectorAll<HTMLElement>('.notes p')];
  buttons.forEach((button, k) => button.addEventListener('click', () => pager.go(stepIndex(steps, i, k))));
  shots.forEach((shot) => shot.addEventListener('click', (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const dialog = showPreview(shot.href, qs<HTMLImageElement>(shot, 'img').alt);
    if (el === presets) wallpapers.zoom(dialog, syncWallpapers);
  }));
  return { el, buttons, shots, notes };
});

function apply(index: number, instant = false): void {
  const ref = steps[index];
  if (!ref) return;
  pages.forEach(({ el, buttons, shots, notes }, i) => {
    const active = ref.section === i;
    el.dataset.state = active ? 'active' : i < ref.section ? 'before' : 'after';
    el.inert = !active;
    el.setAttribute('aria-hidden', String(!active));
    if (!active) return;
    buttons.forEach((button, k) => button.setAttribute('aria-pressed', String(k === ref.sub)));
    notes.forEach((note, k) => { note.hidden = k !== ref.sub; });
    shots.forEach((shot, k) => {
      shot.dataset.state = k === ref.sub ? 'active' : k < ref.sub ? 'before' : 'after';
      shot.inert = k !== ref.sub;
      shot.setAttribute('aria-hidden', String(k !== ref.sub));
    });
  });
  chrome.update(index);
  model.setState({ mode: ref.section === 0 ? 'hero' : 'hidden', focus: 0 }, instant);
  syncWallpapers();
  const hash = stepHash(ref, sections);
  if (location.hash !== hash) history.replaceState(null, '', hash);
}

function indexFor(hash: string) {
  const ref = parseStepHash(hash, sections);
  return ref ? stepIndex(steps, ref.section, ref.sub) : 0;
}

app.addEventListener('click', (event) => {
  const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[href^="#"]') : null;
  if (!link || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
  event.preventDefault();
  pager.go(indexFor(link.hash));
});
pager.index = indexFor(location.hash);
apply(pager.index, true);
window.addEventListener('hashchange', () => pager.go(indexFor(location.hash)));
