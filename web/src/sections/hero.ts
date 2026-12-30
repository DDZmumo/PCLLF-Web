import { h, stagger } from '../lib/dom.ts';
import { icon } from '../lib/icons.ts';
import { LINKS } from '../data/site.ts';
import { RELEASES } from '../data/releases.ts';
import { stripTagPrefix } from '../lib/version.ts';
import { createWindowStack } from '../launcher/preview-stack.ts';
import type { Navigator, SectionView } from './types.ts';

const appearances = [
  { image: 'img/workbench.webp', label: '现代 · 深色' },
  { image: 'img/day.webp', label: '现代 · 浅色' },
  { image: 'img/classic.webp', label: '经典界面' },
];

export function createHero(nav: Navigator): SectionView & { preview: HTMLElement } {
  const stable = RELEASES.find((r) => r.channel === 'stable');
  const stableVersion = stable ? stripTagPrefix(stable.tag) : '';
  const { preview, selector } = createWindowStack(appearances);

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
    h('p.hero-lead.rise', {}, '用模组星图查看依赖关系，按收藏夹管理资源。为每个实例设置登录方式，启动前检查并修复缺失的前置。'),
    h('div.hero-cta.rise', {}, download, watch),
    h(
      'dl.hero-facts.rise',
      {},
      h('div', {}, h('dt', {}, '正式版'), h('dd', { 'data-release-version': 'stable' }, stableVersion)),
      h('div', {}, h('dt', {}, '界面'), h('dd', {}, '现代 / 经典')),
      h('div', {}, h('dt', {}, '平台'), h('dd', {}, 'Windows x64')),
      h('div', {}, h('dt', {}, '运行时'), h('dd', {}, '.NET 10')),
    ),
    h('nav.policy-links.rise', { 'aria-label': '项目政策' },
      h('a', { href: LINKS.signing, lang: 'en' }, 'Code signing policy'),
      h('a', { href: LINKS.privacy }, '隐私政策'),
    ),
  );
  stagger(copy.querySelectorAll('.rise'));

  const el = h(
    'section.section.section-hero',
    { id: 'section-home', 'aria-label': '序章' },
    h('div.hero-backdrop', { 'aria-hidden': 'true' }, h('span.hero-outline', {}, 'PCL-LF')),
    copy,
    selector,
    explore,
  );

  return { el, preview, enter: () => undefined };
}
