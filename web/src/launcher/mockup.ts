import { h } from '../lib/dom.ts';
import { SHEET_CLIP, SURFACES, type LayerSpec } from '../data/layers.ts';

export const asset = (path: string): string => `${import.meta.env.BASE_URL}${path}`;

export interface LayerElements {
  root: HTMLElement;
  anchorRight: HTMLElement;
}

export function buildLayer(spec: LayerSpec, index: number): LayerElements {
  const { x, y, w, h: height } = spec.rect;
  const body = h('div.layer-body');
  for (const part of SURFACES.filter((item) => item.layer === spec.id)) {
    const image = h('img', { src: asset(`wpf/${part.file}.webp`), alt: '', draggable: 'false' });
    Object.assign(image.style, {
      position: 'absolute', maxWidth: 'none', pointerEvents: 'none',
      left: `${part.x - x}px`, top: `${part.y - y}px`, width: `${part.w}px`, height: `${part.h}px`,
    });
    if (part.file === 'sheet') image.style.clipPath = SHEET_CLIP;
    body.append(image);
  }
  const anchorRight = h('i.layer-anchor', { style: `left:${w}px;top:${height / 2}px` });
  const root = h(
    'div.layer',
    {
      'data-layer': spec.id,
      'data-index': index,
      style: `left:${x}px;top:${y}px;width:${w}px;height:${height}px`,
    },
    body,
    h('div.layer-frame', {}, h('span.layer-code', {}, spec.code)),
    anchorRight,
  );
  return { root, anchorRight };
}
