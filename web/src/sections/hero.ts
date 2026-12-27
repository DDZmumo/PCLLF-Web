import { h, stagger } from '../lib/dom.ts';
import { icon } from '../lib/icons.ts';
import { RELEASES } from '../data/releases.ts';
import { stripTagPrefix } from '../lib/version.ts';
import { asset } from '../launcher/mockup.ts';
import type { Navigator, SectionView } from './types.ts';

const appearances = [
  { image: 'workbench', label: '现代 · 深色' },
  { image: 'day', label: '现代 · 浅色' },
  { image: 'classic', label: '经典界面' },
];

export function createHero(nav: Navigator): SectionView & { preview: HTMLElement } {
  const stable = RELEASES.find((r) => r.channel === 'stable');
  const stableVersion = stable ? stripTagPrefix(stable.tag) : '';
  const windows = appearances.map(({ image, label }) =>
    h('img', { src: asset(`img/${image}.webp`), alt: label, draggable: 'false', decoding: 'async' }),
  );
  const preview = h('div.hero-preview', {}, ...windows);
  const choices = appearances.map(({ label }, i) => {
    const button = h('button', { type: 'button' }, label);
    button.addEventListener('click', () => select(i));
    return button;
  });

  function select(selected: number): void {
    windows.forEach((img, i) => {
      const position = (i - selected + windows.length) % windows.length;
      img.dataset.position = ['front', 'right', 'left'][position];
      img.setAttribute('aria-hidden', String(i !== selected));
      choices[i]?.setAttribute('aria-pressed', String(i === selected));
    });
  }
  select(0);

  const download = h(
    'button.btn.btn-primary',
    { type: 'button', 'data-release-label': 'stable' },
    icon('download', 18),
    h('span', {}, `下载 ${stableVersion} 正式版`),
  );
  download.addEventListener('click', () => nav.goTo('download'));

  const watch = h('button.btn.btn-ghost', { type: 'button' }, '开始漫游', icon('arrowRight', 17));
  watch.addEventListener('click', () => nav.goTo('tour'));
  const explore = h('button.scroll-cue.pe', { type: 'button' }, h('span', {}, '向下滚动，逐步探索'), icon('arrowDown', 16));
  explore.addEventListener('click', () => nav.goTo('tour'));

  const copy = h(
    'div.hero-copy.pe',
    {},
    h('p.eyebrow.rise', {}, h('i.dot'), 'MINECRAFT JAVA LAUNCHER · C# / .NET 10'),
    h('h1.hero-title.rise', {}, h('span.hero-title-a', {}, 'PCL'), h('span.hero-title-b', {}, 'Living Fork')),
    h('p.hero-cn.rise', {}, '源自 PCL 的双界面 Minecraft 启动器'),
    h('p.hero-lead.rise', {}, '在种子地图上找一片樱花林，飞近看看。锁定常用模组的版本，把调好的整合包分享给朋友。'),
    h('div.hero-cta.rise', {}, download, watch),
    h(
      'dl.hero-facts.rise',
      {},
      h('div', {}, h('dt', {}, '正式版'), h('dd', { 'data-release-version': 'stable' }, stableVersion)),
      h('div', {}, h('dt', {}, '界面'), h('dd', {}, '现代 / 经典')),
      h('div', {}, h('dt', {}, '平台'), h('dd', {}, 'Windows x64')),
      h('div', {}, h('dt', {}, '运行时'), h('dd', {}, '.NET 10')),
    ),
  );
  stagger(copy.querySelectorAll('.rise'));

  const el = h(
    'section.section.section-hero',
    { id: 'section-home', 'aria-label': '序章' },
    h('div.hero-backdrop', { 'aria-hidden': 'true' }, h('span.hero-outline', {}, 'PCL-LF')),
    copy,
    h('div.hero-choices.pe.rise', { role: 'group', 'aria-label': '预览启动器界面' }, ...choices),
    explore,
  );

  return { el, preview, enter: () => undefined };
}
