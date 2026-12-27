import { h, stagger } from '../lib/dom.ts';
import { icon } from '../lib/icons.ts';
import { pad2 } from '../lib/format.ts';
import { LAYERS } from '../data/layers.ts';
import type { Navigator, SectionView } from './types.ts';

export interface AnatomyView extends SectionView {
  panel: HTMLElement;
}

export function createAnatomy(nav: Navigator): AnatomyView {
  const items = LAYERS.map((layer, i) => {
    const button = h(
      'button.ana-item',
      { type: 'button', 'aria-label': `${layer.code} ${layer.name}` },
      h('span.ana-item-code', {}, pad2(i + 1)),
      h('span.ana-item-name', {}, layer.name),
    );
    button.addEventListener('click', () => nav.goTo('anatomy', i + 1));
    return button;
  });

  const overviewButton = h('button.ana-overview', { type: 'button' }, icon('grid', 14), h('span', {}, '整体展开'));
  overviewButton.addEventListener('click', () => nav.goTo('anatomy', 0));
  const layerSelect = h('select.ana-select', { 'aria-label': '选择图层' },
    h('option', { value: 0 }, '整体展开'),
    ...LAYERS.map((layer, i) => h('option', { value: i + 1 }, layer.name)),
  );
  layerSelect.addEventListener('change', () => nav.goTo('anatomy', layerSelect.selectedIndex));

  const intro = h(
    'div.ana-intro.pe',
    {},
    h('ol.ana-list.rise', {}, ...items.map((item) => h('li', {}, item))),
    h('div.ana-tools.rise', {}, overviewButton, layerSelect, h('span.ana-hint', {}, '可拖动旋转')),
  );
  stagger(intro.querySelectorAll('.rise'));

  const panelCode = h('span.ana-panel-code');
  const panelCount = h('span.ana-panel-count');
  const panelName = h('h3.ana-panel-name');
  const panelSummary = h('p.ana-panel-summary');
  const panelSpecs = h('dl.ana-panel-specs');
  const prev = h('button.icon-btn', { type: 'button', 'aria-label': '上一层' }, icon('back', 16));
  const next = h('button.icon-btn.is-flip', { type: 'button', 'aria-label': '下一层' }, icon('back', 16));
  let current = 0;
  prev.addEventListener('click', () => nav.goTo('anatomy', Math.max(0, current - 1)));
  next.addEventListener('click', () => nav.goTo('anatomy', Math.min(LAYERS.length, current + 1)));

  const panel = h(
    'aside.ana-panel.pe',
    { 'aria-live': 'polite' },
    h('header.ana-panel-head', {}, panelCode, panelCount),
    h('div.ana-panel-body', {}, panelName, panelSummary, panelSpecs),
    h('footer.ana-panel-foot', {}, h('span.ana-panel-src', {}, 'SRC · GlassLauncherView.xaml'), h('div.ana-panel-nav', {}, prev, next)),
  );

  const el = h('section.section.section-anatomy', { id: 'section-anatomy', 'aria-label': '界面拆解' }, intro, panel);

  function fillPanel(index: number): void {
    const layer = LAYERS[index];
    if (!layer) return;
    panelCode.textContent = `${layer.code} · ${layer.en}`;
    panelCount.textContent = `${pad2(index + 1)} / ${pad2(LAYERS.length)}`;
    panelName.textContent = layer.name;
    panelSummary.textContent = layer.summary;
    panelSpecs.replaceChildren(
      ...layer.specs.map(([label, value]) => h('div', {}, h('dt', {}, icon('check', 12), label), h('dd', {}, value))),
    );
    panel.classList.remove('is-swap');
    void panel.offsetWidth; // restart the swap animation
    panel.classList.add('is-swap');
  }

  return {
    el,
    panel,
    enter(sub) {
      current = sub;
      layerSelect.selectedIndex = sub;
      const focus = sub - 1;
      el.dataset.sub = String(sub);
      el.classList.toggle('is-focus', focus >= 0);
      panel.inert = focus < 0;
      items.forEach((item, i) => {
        item.classList.toggle('is-active', i === focus);
        item.setAttribute('aria-current', i === focus ? 'step' : 'false');
      });
      overviewButton.classList.toggle('is-active', focus < 0);
      if (focus >= 0) fillPanel(focus);
      prev.disabled = sub <= 0;
      next.disabled = sub >= LAYERS.length;
    },
  };
}
