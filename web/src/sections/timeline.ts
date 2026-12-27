import { h, stagger } from '../lib/dom.ts';
import { icon } from '../lib/icons.ts';
import { formatDate } from '../lib/format.ts';
import { stripTagPrefix } from '../lib/version.ts';
import { fetchLiveReleaseData } from '../lib/releases-api.ts';
import { releasePageUrl, type DownloadSource, type ReleaseChannel } from '../data/releases.ts';
import { TIMELINE, type TimelineData, type TimelineEntry } from '../data/timeline.ts';
import { LINKS } from '../data/site.ts';
import { readSource } from './download.ts';
import type { SectionView } from './types.ts';

const ROWS: { channel: ReleaseChannel; label: string; en: string }[] = [
  { channel: 'stable', label: '正式版', en: 'STABLE' },
  { channel: 'preview', label: '预发布', en: 'PREVIEW' },
];

function stop(entry: TimelineEntry, source: DownloadSource, latest: boolean, index: number): HTMLElement {
  return h(
    'li',
    { class: `tl-stop${latest ? ' is-latest' : ''}`, style: `--i:${index}` },
    h('time.tl-date', { datetime: entry.publishedAt }, formatDate(entry.publishedAt).slice(5)),
    h('i.tl-node', { 'aria-hidden': 'true' }),
    h(
      'a.tl-version',
      { href: releasePageUrl(source, entry.tag), target: '_blank', rel: 'noopener', title: '更新说明' },
      stripTagPrefix(entry.tag),
      icon('external', 12),
    ),
    h('span.tl-title', {}, entry.title),
    h('ul.tl-points', {}, ...entry.points.map((p) => h('li', {}, p))),
  );
}

export function createTimeline(): SectionView {
  let data: TimelineData = { stable: [...TIMELINE.stable], preview: [...TIMELINE.preview] };
  let source = readSource();
  const tracks = ROWS.map(() => h('ol.tl-track'));

  function render(): void {
    ROWS.forEach((row, r) => {
      // Oldest on the left so each line reads forward in time.
      const ordered = [...data[row.channel]].reverse();
      tracks[r]?.replaceChildren(...ordered.map((entry, i) => stop(entry, source, i === ordered.length - 1, i + r * 2)));
    });
  }

  const inner = h(
    'div.tl-inner',
    {},
    h(
      'header.tl-head',
      {},
      h('div', {}, h('p.eyebrow.rise', {}, h('i.dot'), '02 / CHANGELOG'), h('h2.section-title.rise', {}, '更新时间线')),
      h('a.tl-all.rise', { href: LINKS.releases, target: '_blank', rel: 'noopener' }, '全部版本', icon('arrowRight', 14)),
    ),
    ...ROWS.map((row, r) =>
      h(
        'section',
        { class: `tl-row rise is-${row.channel}`, 'aria-label': `${row.label}最近五个版本` },
        h('div.tl-label', {}, h('b', {}, row.label), h('span', {}, row.en)),
        tracks[r] ?? null,
      ),
    ),
  );
  stagger(inner.querySelectorAll('.rise'));

  const el = h(
    'section.section.section-timeline',
    { id: 'section-timeline', 'aria-label': '更新时间线' },
    h('div.tl-scroll.pe', { 'data-scroll': '' }, inner),
  );
  render();

  window.addEventListener('pcllf:source', (event) => {
    source = (event as CustomEvent<DownloadSource>).detail;
    render();
  });
  void fetchLiveReleaseData().then((fresh) => {
    if (!fresh) return;
    data = fresh.timeline;
    render();
  });

  return { el, enter: () => undefined };
}
