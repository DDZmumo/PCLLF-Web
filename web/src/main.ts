import './styles/base.css';
import './styles/chrome.css';
import './styles/model.css';
import './styles/sections.css';
import './styles/download.css';
import './styles/timeline.css';
import './styles/tour.css';

import { h, prefersReducedMotion, qs } from './lib/dom.ts';
import { icon } from './lib/icons.ts';
import { pad2 } from './lib/format.ts';
import { flattenSteps, parseStepHash, stepHash, stepIndex } from './core/steps.ts';
import { Pager } from './core/pager.ts';
import { DETAILS, LINKS, SECTIONS } from './data/site.ts';
import { CHAPTERS } from './data/features.ts';
import { sceneIndex } from './data/tour.ts';
import { LauncherModel } from './launcher/model.ts';
import { asset } from './launcher/mockup.ts';
import { createHero } from './sections/hero.ts';
import { createTour } from './sections/tour.tsx';
import { createAnatomy } from './sections/anatomy.ts';
import { createFeatures } from './sections/features.ts';
import { createTimeline } from './sections/timeline.ts';
import { createDownload } from './sections/download.ts';
import type { Navigator, SectionView } from './sections/types.ts';

const app = qs(document, '#app');
const steps = flattenSteps(SECTIONS);
let pager: Pager | null = null;

const nav: Navigator = {
  goTo(sectionId, sub = 0, item) {
    if (sectionId === 'features' || sectionId === 'anatomy') {
      openDetails(sectionId, sub, item);
      return;
    }
    const section = SECTIONS.findIndex((s) => s.id === sectionId);
    if (section >= 0) pager?.go(stepIndex(steps, section, sub));
  },
};

/* ---------- views ---------- */

const anatomy = createAnatomy(nav);
const features = createFeatures(nav);
const hero = createHero(nav);
const views: SectionView[] = [
  hero,
  createTour(nav),
  createTimeline(),
  createDownload(),
];

/* ---------- chrome ---------- */

const sectionLabel = h('span.top-section');
const catalogue = h('button.top-link.catalogue', { type: 'button', 'aria-label': '全部功能', 'aria-haspopup': 'dialog' },
  icon('grid', 16), h('span', {}, '全部功能'));
catalogue.addEventListener('click', () => nav.goTo('features', 0, 0));
const top = h(
  'header.topbar',
  {},
  h(
    'a.brand',
    { href: '#home', 'aria-label': 'PCL Living Fork Web 首页' },
    h('img.brand-logo', { src: asset('img/logo-web.svg'), alt: 'PCLLF Web', width: 90, height: 32 }),
    h('span.brand-text', {}, h('b', {}, 'PCL Living Fork'), h('small', {}, 'PCLLF · MINECRAFT LAUNCHER')),
  ),
  h('div.top-center', {}, h('i.dot'), sectionLabel),
  h(
    'nav.top-actions',
    { 'aria-label': '快捷入口' },
    catalogue,
    h('a.top-link', { href: LINKS.repo, target: '_blank', rel: 'noopener', 'aria-label': 'GitHub 仓库' }, icon('github', 18), h('span', {}, 'GitHub')),
    h('a.top-link', { href: LINKS.qq, target: '_blank', rel: 'noopener', 'aria-label': 'QQ 交流群' }, icon('qq', 18), h('span', {}, '交流群')),
  ),
);
const topDownload = h('button.btn.btn-small', { type: 'button' }, icon('download', 15), h('span', {}, '下载'));
topDownload.addEventListener('click', () => nav.goTo('download'));
qs(top, '.top-actions').append(topDownload);

const navButtons = SECTIONS.map((section, i) => {
  const button = h(
    'button.nav-item',
    { type: 'button', 'aria-label': `${pad2(i)} ${section.label}` },
    h('span.nav-num', {}, pad2(i)),
    h('span.nav-label', {}, section.label),
  );
  button.addEventListener('click', () => nav.goTo(section.id));
  return button;
});
const progress = h('i.bottom-progress');
const icpNumber = import.meta.env.VITE_ICP_NUMBER?.trim();
const bottom = h(
  'footer.bottombar',
  {},
  h('span.bottom-meta', {}, 'PCL LIVING FORK', h('b', {}, 'LF')),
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
  tick.addEventListener('click', () => pager?.go(i));
  return tick;
});
const ruler = h('div.ruler', { 'aria-hidden': 'true' }, ...ticks);

const stageHost = h('div.stage-host');
const sectionsHost = h('main.sections', {}, ...views.map((v) => v.el));
app.append(h('div.backdrop', { 'aria-hidden': 'true' }, h('i.backdrop-glow'), h('i.backdrop-grid')), stageHost, sectionsHost, top, bottom, ruler);

/* ---------- model ---------- */

const model = new LauncherModel(stageHost, hero.preview, {
  onSelectLayer: (index) => nav.goTo('anatomy', index + 1),
  onActivate: () => nav.goTo('tour'),
});
model.setPanel(anatomy.panel);

/* ---------- optional details, outside the wheel sequence ---------- */

const closeDetails = h('button.detail-close', { type: 'button', 'aria-label': '关闭详情' }, icon('close', 19));
const detailTitle = h('h2', { id: 'detail-title' });
const detailContent = h('div.detail-content', {}, features.el, anatomy.el);
const dialog = h('dialog.details', { 'aria-labelledby': 'detail-title' },
  h('header.detail-head', {}, detailTitle, closeDetails), detailContent);
document.body.append(dialog);
let layer = 0;

function openDetails(id: 'features' | 'anatomy', sub: number, item?: number): void {
  const inspecting = id === 'anatomy';
  dialog.dataset.view = id;
  detailTitle.textContent = inspecting ? '工作台拆解' : '全部功能';
  features.el.hidden = inspecting;
  anatomy.el.hidden = !inspecting;
  features.el.dataset.state = inspecting ? 'after' : 'active';
  anatomy.el.dataset.state = inspecting ? 'active' : 'after';
  if (inspecting) {
    if (!dialog.contains(stageHost)) dialog.prepend(stageHost);
    layer = sub;
    anatomy.enter(sub, 1);
    model.setState(sub === 0 ? { mode: 'overview', focus: 0 } : { mode: 'focus', focus: sub - 1 }, !dialog.open);
  } else {
    features.enter(sub, item);
  }
  if (!dialog.open) dialog.showModal();
  const hash = stepHash({ section: DETAILS.findIndex((detail) => detail.id === id), sub }, DETAILS);
  if (location.hash !== hash) history.replaceState(null, '', hash);
}

function restorePage(): void {
  if (dialog.contains(stageHost)) {
    app.insertBefore(stageHost, sectionsHost);
    model.setState({ mode: document.body.dataset.section === 'home' ? 'hero' : 'hidden', focus: 0 }, true);
  }
  if (pager && parseStepHash(location.hash, DETAILS)) {
    const ref = steps[pager.index];
    if (ref) history.replaceState(null, '', stepHash(ref, SECTIONS));
  }
}

closeDetails.addEventListener('click', () => dialog.close());
dialog.addEventListener('close', () => {
  if (!dialog.open) restorePage();
});
for (const event of ['wheel', 'touchstart', 'touchmove', 'touchend']) {
  dialog.addEventListener(event, (e) => e.stopPropagation());
}
dialog.addEventListener('keydown', (event) => {
  event.stopPropagation();
  if (dialog.dataset.view !== 'anatomy' || event.target instanceof HTMLSelectElement) return;
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    const direction = event.key === 'ArrowLeft' ? -1 : 1;
    openDetails('anatomy', Math.max(0, Math.min(DETAILS[0].steps - 1, layer + direction)));
  }
});

/* ---------- step changes ---------- */

function apply(index: number, previous: number, instant = false): void {
  const ref = steps[index];
  const prevRef = steps[previous];
  if (!ref) return;
  const direction: 1 | -1 = index >= previous ? 1 : -1;
  const meta = SECTIONS[ref.section];

  if (prevRef && prevRef.section !== ref.section) views[prevRef.section]?.leave?.();
  views.forEach((view, i) => {
    const state = i === ref.section ? 'active' : i < ref.section ? 'before' : 'after';
    view.el.dataset.state = state;
    view.el.setAttribute('aria-hidden', String(state !== 'active'));
    view.el.inert = state !== 'active';
  });
  if (!prevRef || prevRef.section !== ref.section || prevRef.sub !== ref.sub || instant) {
    views[ref.section]?.enter(ref.sub, direction);
  }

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

  model.setState({ mode: meta?.id === 'home' ? 'hero' : 'hidden', focus: 0 }, instant);
  const hash = stepHash(ref, SECTIONS);
  if (hash && location.hash !== hash) history.replaceState(null, '', hash);
}

const initialDetail = parseStepHash(location.hash, DETAILS);
const initialGroup = initialDetail && DETAILS[initialDetail.section]?.id === 'features'
  ? CHAPTERS[initialDetail.sub] : undefined;
const firstScene = initialGroup?.items.find((entry) => entry.scenes?.length)?.scenes?.[0];
const initial = initialDetail
  ? { section: SECTIONS.findIndex((section) => section.id === 'tour'), sub: sceneIndex(initialGroup ? firstScene ?? 'collection' : 'layers') }
  : parseStepHash(location.hash, SECTIONS);
const startIndex = initial ? stepIndex(steps, initial.section, initial.sub) : 0;
pager = new Pager({ count: steps.length, onChange: (index, previous) => apply(index, previous) });
pager.index = startIndex;
apply(startIndex, startIndex, true);
if (initialDetail) nav.goTo(DETAILS[initialDetail.section]!.id, initialDetail.sub);

window.addEventListener('hashchange', () => {
  const detail = parseStepHash(location.hash, DETAILS);
  if (detail) return nav.goTo(DETAILS[detail.section]!.id, detail.sub);
  if (dialog.open) dialog.close();
  const ref = parseStepHash(location.hash, SECTIONS);
  if (ref) pager?.go(stepIndex(steps, ref.section, ref.sub));
});
qs(top, '.brand').addEventListener('click', (event) => {
  event.preventDefault();
  pager?.go(0);
});

let resizeFrame = 0;
window.addEventListener('resize', () => {
  cancelAnimationFrame(resizeFrame);
  resizeFrame = requestAnimationFrame(() => model.resize());
});

document.documentElement.classList.toggle('reduced-motion', prefersReducedMotion());
requestAnimationFrame(() => document.body.classList.add('is-ready'));
