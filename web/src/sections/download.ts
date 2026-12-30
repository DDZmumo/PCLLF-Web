import { h, stagger } from '../lib/dom.ts';
import { icon } from '../lib/icons.ts';
import { formatBytes, formatDate, pad2 } from '../lib/format.ts';
import { stripTagPrefix } from '../lib/version.ts';
import { fetchLiveReleaseData } from '../lib/releases-api.ts';
import { assetUrl, RELEASES, releasePageUrl, type DownloadSource, type ReleaseInfo } from '../data/releases.ts';
import { LINKS } from '../data/site.ts';
import { asset } from '../launcher/mockup.ts';
import type { SectionView } from './types.ts';

const SOURCE_KEY = 'pcllf.download-source';

const SOURCES: { id: DownloadSource; label: string }[] = [
  { id: 'cnb', label: 'CNB 国内' },
  { id: 'github', label: 'GitHub' },
];

export function readSource(): DownloadSource {
  try {
    const saved = localStorage.getItem(SOURCE_KEY);
    return saved === 'github' || saved === 'cnb' ? saved : 'cnb';
  } catch {
    return 'cnb';
  }
}

function saveSource(source: DownloadSource): void {
  try {
    localStorage.setItem(SOURCE_KEY, source);
  } catch {
    // Not persisting the choice is harmless.
  }
}

const external = { target: '_blank', rel: 'noopener' } as const;

/** "ZIP 9.3 MB · SHA256 · 更新说明" — secondary files as one quiet line of text links. */
function fileLine(release: ReleaseInfo, source: DownloadSource, includeExe: boolean): HTMLElement {
  const parts: HTMLElement[] = [];
  const order = { exe: 0, zip: 1, sums: 2 } as const;
  for (const file of [...release.assets].sort((x, y) => order[x.kind] - order[y.kind])) {
    if (file.kind === 'exe' && !includeExe) continue;
    const label = file.kind === 'exe' ? 'EXE' : file.kind === 'zip' ? 'ZIP' : 'SHA256';
    parts.push(
      h(
        'a',
        { href: assetUrl(source, release.tag, file.name), rel: 'noopener' },
        label,
        file.kind === 'sums' ? null : h('small', {}, formatBytes(file.size)),
      ),
    );
  }
  parts.push(h('a', { href: releasePageUrl(source, release.tag), ...external }, '更新说明', icon('external', 11)));
  return h('p.dl-files', {}, ...parts);
}

/** Same 190 × 48 shape as the launcher's launch button; the preview variant is outlined. */
function downloadButton(release: ReleaseInfo, source: DownloadSource, variant: 'solid' | 'outline'): HTMLElement | null {
  const exe = release.assets.find((a) => a.kind === 'exe');
  if (!exe) return null;
  return h(
    'a',
    { class: `dl-go is-${variant}`, href: assetUrl(source, release.tag, exe.name), rel: 'noopener' },
    icon('download', 16),
    h('span', {}, variant === 'solid' ? '下载' : '下载预发布版'),
    h('small', {}, formatBytes(exe.size)),
  );
}

function stableBlock(release: ReleaseInfo, source: DownloadSource): HTMLElement {
  return h(
    'div.dl-stable',
    {},
    h('p.dl-kicker', {}, '正式版', h('time', { datetime: release.publishedAt }, formatDate(release.publishedAt))),
    h('h2.dl-version', {}, stripTagPrefix(release.tag)),
    release.highlights[0] ? h('p.dl-highlight', {}, release.highlights[0]) : null,
    downloadButton(release, source, 'solid'),
    fileLine(release, source, false),
  );
}

function previewBlock(release: ReleaseInfo, source: DownloadSource): HTMLElement {
  return h(
    'div.dl-preview',
    {},
    h('p.dl-kicker', {}, '预发布', h('time', { datetime: release.publishedAt }, formatDate(release.publishedAt))),
    h('b.dl-preview-version', {}, stripTagPrefix(release.tag)),
    release.highlights[0] ? h('p.dl-preview-note', {}, release.highlights[0]) : null,
    downloadButton(release, source, 'outline'),
    fileLine(release, source, false),
  );
}

export function createDownload(): SectionView {
  let source = readSource();
  let releases: ReleaseInfo[] = [...RELEASES];

  const main = h('div.dl-main');
  const preview = h('div.dl-preview-slot');
  const sourceButtons = SOURCES.map((option) => {
    const button = h('button.dl-src', { type: 'button', role: 'radio', 'data-source': option.id }, option.label);
    button.addEventListener('click', () => {
      source = option.id;
      saveSource(source);
      render();
      window.dispatchEvent(new CustomEvent<DownloadSource>('pcllf:source', { detail: source }));
    });
    return button;
  });

  function render(): void {
    const stable = releases.find((r) => r.channel === 'stable');
    const next = releases.find((r) => r.channel === 'preview');
    main.replaceChildren(...(stable ? [stableBlock(stable, source)] : []));
    preview.replaceChildren(...(next ? [previewBlock(next, source)] : []));
    sourceButtons.forEach((b) => {
      const on = b.dataset.source === source;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-checked', String(on));
    });
    // Keep the prologue facts in sync with whatever the API returned.
    for (const channel of ['stable', 'preview'] as const) {
      const r = releases.find((x) => x.channel === channel);
      document.querySelectorAll<HTMLElement>(`[data-release-version="${channel}"]`).forEach((el) => {
        el.textContent = r ? stripTagPrefix(r.tag) : '—';
      });
      document.querySelectorAll<HTMLElement>(`[data-release-label="${channel}"] span`).forEach((el) => {
        if (r) el.textContent = `下载 ${stripTagPrefix(r.tag)} ${channel === 'stable' ? '正式版' : '预发布版'}`;
      });
    }
  }

  const links: [string, string][] = [
    [asset('neuro/'), 'Neurosama 双子特别版'],
    [LINKS.releases, '历史版本'],
    [LINKS.issues, '问题反馈'],
    [LINKS.qq, 'QQ 交流群'],
    [LINKS.building, '自行编译'],
  ];

  const inner = h(
    'div.dl-inner',
    {},
    h('p.eyebrow.rise', {}, h('i.dot'), '03 / DOWNLOAD'),
    h(
      'div.dl-grid',
      {},
      h(
        'div.dl-left.rise',
        {},
        main,
        h('nav.policy-links', { 'aria-label': '下载前阅读' },
          h('a', { href: LINKS.signing, lang: 'en' }, 'Code signing policy'),
          h('a', { href: LINKS.privacy }, '隐私政策'),
        ),
        h(
          'div.dl-meta',
          {},
          h('span', {}, 'Windows x64'),
          h('a', { href: LINKS.dotnet, ...external }, '需要 .NET 10 桌面运行时', icon('external', 11)),
          h('span.dl-srcs', { role: 'radiogroup', 'aria-label': '下载源' }, ...sourceButtons),
        ),
      ),
      h(
        'div.dl-right.rise',
        {},
        preview,
        h(
          'ol.dl-index',
          {},
          ...links.map(([href, label], i) =>
            h('li', {}, h('a', { href, ...(href.startsWith('https:') ? external : {}) }, h('span', {}, pad2(i + 1)), label, icon('arrowRight', 14))),
          ),
        ),
      ),
    ),
    h(
      'footer.site-credits.rise',
      {},
      h('div.credit-group', {},
        h('a', { href: LINKS.repo, ...external }, '启动器源码'),
        h('a', { href: LINKS.license, ...external }, 'MPL-2.0'),
        h('a', { href: LINKS.notice, ...external }, '启动器版权声明'),
      ),
      h('div.credit-group', {},
        h('a', { href: LINKS.websiteRepo, ...external }, '网站源码'),
        h('a', { href: `${LINKS.websiteRepo}/blob/main/LICENSE`, ...external }, 'AGPL-3.0-only'),
        h('a', { href: `${LINKS.websiteRepo}/blob/main/docs/NOTICE.md`, ...external }, '网站许可与署名'),
      ),
      h('p.credit-origin', {},
        '源自 ', h('a', { href: LINKS.upstream, ...external }, 'Plain Craft Launcher'),
        '（龙腾猫跃 / 成都瓜皮龙科技） · 参考 ',
        h('a', { href: LINKS.pclce, ...external }, 'PCL-CE'), '、',
        h('a', { href: LINKS.pclse, ...external }, 'PCLSE'),
        ' · 与 PCL 官方、PCL-CE、Mojang 无隶属关系',
      ),
    ),
  );
  stagger(inner.querySelectorAll('.rise'));

  const el = h(
    'section.section.section-download',
    { id: 'section-download', 'aria-label': '下载' },
    h('img.dl-mark', { src: asset('img/logo-light.svg'), alt: '', 'aria-hidden': 'true', draggable: 'false' }),
    h('div.dl-scroll.pe', { 'data-scroll': '' }, inner),
  );
  render();

  void fetchLiveReleaseData().then((fresh) => {
    if (!fresh) return;
    releases = fresh.releases;
    render();
  });

  return { el, enter: () => undefined };
}
