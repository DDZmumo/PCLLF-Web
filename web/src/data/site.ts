import { CHAPTERS } from './features.ts';
import { LAYERS } from './layers.ts';
import { SHOTS } from './tour.ts';
import { REPO } from './releases.ts';
import type { SectionMeta } from '../core/steps.ts';

export interface SectionInfo extends SectionMeta {
  label: string;
  en: string;
}

export const SECTIONS: readonly SectionInfo[] = [
  { id: 'home', label: '序章', en: 'PROLOGUE', steps: 1 },
  { id: 'tour', label: '漫游', en: 'TOUR', steps: SHOTS.length },
  { id: 'timeline', label: '更新', en: 'CHANGELOG', steps: 1 },
  { id: 'download', label: '下载', en: 'DOWNLOAD', steps: 1 },
];

// Existing shared links still open the optional inspector or feature catalogue.
export const DETAILS = [
  { id: 'anatomy', steps: LAYERS.length + 1 },
  { id: 'features', steps: CHAPTERS.length },
] as const;

export const LINKS = {
  signing: './code-signing/',
  privacy: './privacy/',
  websiteRepo: 'https://github.com/DDZmumo/PCLLF-Web',
  repo: `https://github.com/${REPO}`,
  releases: `https://github.com/${REPO}/releases`,
  issues: `https://github.com/${REPO}/issues`,
  cnb: 'https://cnb.cool/ddzmumo/PCL-Living-Fork/-/releases',
  qq: 'https://qm.qq.com/q/MX1RivlHeE',
  dotnet: 'https://dotnet.microsoft.com/download/dotnet/10.0',
  building: `https://github.com/${REPO}/blob/main/docs/BUILDING_MODERN.md`,
  notice: `https://github.com/${REPO}/blob/main/NOTICE.md`,
  license: `https://github.com/${REPO}/blob/main/LICENSE`,
  upstream: 'https://github.com/Meloong-Git/PCL',
  pclce: 'https://github.com/PCL-Community/PCL-CE',
  pclse: 'https://github.com/Hydrogen-Peroxide/PCL-Symbio-Edition',
  sponsor: 'https://meloong.com/afd/a/LTCat',
  beian: 'https://beian.miit.gov.cn/',
} as const;
