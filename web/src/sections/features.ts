import { h, stagger } from '../lib/dom.ts';
import { pad2 } from '../lib/format.ts';
import { icon } from '../lib/icons.ts';
import { asset } from '../launcher/mockup.ts';
import { CHAPTERS, type FeatureChapter } from '../data/features.ts';
import { showPreview } from './preview.ts';
import type { Navigator } from './types.ts';

const LETTERS = 'ABCDEFGH';

function createChapter(chapter: FeatureChapter) {
  const items: HTMLButtonElement[] = [];
  const plates = chapter.items.map((item, i) => {
    const { image, title } = item;
    const src = asset(image);
    const visual = h('button.feat-shot', { type: 'button', 'aria-label': `放大查看${title}` },
      h('img', { src, alt: title, loading: 'lazy', decoding: 'async' }),
    );
    visual.addEventListener('click', () => showPreview(src, title));
    const zoom = h('button.feat-watch', { type: 'button' }, icon('search', 15), '放大');
    zoom.addEventListener('click', () => showPreview(src, title));
    return h(
      'figure.plate',
      { id: `plate-${item.id}`, 'data-index': i },
      h(
        'figcaption.plate-cap',
        {},
        h('span.plate-tools', {}, zoom),
      ),
      h('div.plate-frame', {}, visual),
    );
  });

  let current = -1;
  function select(index: number): void {
    if (index === current) return;
    const previous = current;
    current = index;
    items.forEach((item, i) => {
      item.classList.toggle('is-active', i === index);
      item.setAttribute('aria-expanded', String(i === index));
    });
    plates.forEach((plate, i) => {
      plate.classList.toggle('is-active', i === index);
      plate.classList.toggle('is-before', previous >= 0 && i < index);
      plate.setAttribute('aria-hidden', String(i !== index));
      plate.inert = i !== index;
    });
  }

  chapter.items.forEach((item, i) => {
    const button = h(
      'button.feat-item',
      { type: 'button', 'aria-controls': `plate-${item.id}` },
      h('span.feat-item-key', {}, LETTERS[i] ?? String(i + 1)),
      h('span.feat-item-title', {}, item.title),
      h(
        'span.feat-item-detail',
        {},
        h(
          'span.feat-item-detail-inner',
          {},
          h('span.feat-item-desc', {}, item.desc),
          h('span.feat-item-tags', {}, ...item.tags.map((t) => h('span.tag', {}, t))),
        ),
      ),
    );
    button.addEventListener('click', () => select(i));
    items.push(button);
  });

  const copy = h(
    'div.feat-copy.pe',
    { 'data-scroll': '' },
    h('h2.section-title.rise', {}, chapter.title),
    h('p.section-lead.rise', {}, chapter.lead),
    h('ol.feat-list.rise', {}, ...items.map((item) => h('li', {}, item))),
    h('div.feat-more.rise', {}, h('span.feat-more-label', {}, '也包括'), ...chapter.more.map((m) => h('span.tag.tag-quiet', {}, m))),
  );
  stagger(copy.querySelectorAll('.rise'), 1);

  const el = h('div.chapter', { 'data-chapter': chapter.id }, copy, h('div.feat-stage.pe', {}, ...plates));
  select(0);
  return { el, select };
}

export function createFeatures(nav: Navigator) {
  const chapters = CHAPTERS.map(createChapter);
  const tabs = CHAPTERS.map((chapter, i) => {
    const tab = h('button.chapter-tab', { type: 'button', role: 'tab' }, h('span', {}, pad2(i + 1)), chapter.label);
    tab.addEventListener('click', () => nav.goTo('features', i));
    return tab;
  });

  const head = h(
    'div.feat-head.pe',
    {},
    h('div.chapter-tabs', { role: 'tablist', 'aria-label': '功能章节' }, ...tabs),
  );

  const el = h(
    'section.section.section-feature',
    { id: 'section-features', 'aria-label': '功能', 'data-scroll': '' },
    head,
    ...chapters.map((chapter) => chapter.el),
  );

  return {
    el,
    enter(sub: number, item?: number) {
      el.scrollTop = 0;
      if (item !== undefined) chapters[sub]?.select(item);
      chapters.forEach(({ el: chapter }, i) => {
        chapter.inert = i !== sub;
        if (i === sub) chapter.querySelector('.feat-copy')?.scrollTo(0, 0);
        chapter.classList.toggle('is-active', i === sub);
        chapter.dataset.pos = i < sub ? 'before' : i > sub ? 'after' : 'current';
        chapter.setAttribute('aria-hidden', String(i !== sub));
      });
      tabs.forEach((tab, i) => {
        tab.classList.toggle('is-active', i === sub);
        tab.setAttribute('aria-selected', String(i === sub));
      });
    },
  };
}
