import { LAYERS, MODEL_SIZE, type LayerSpec } from '../data/layers.ts';

export type PoseKey = 'tx' | 'ty' | 'scale' | 'rx' | 'ry' | 'rz' | 'px' | 'py' | 'pz' | 'explode' | 'ghost' | 'opacity';
export type Pose = Record<PoseKey, number>;

export type ModelMode = 'hero' | 'overview' | 'focus' | 'hidden';

export interface ModelState {
  mode: ModelMode;
  /** Focused layer index, used in "focus" mode. */
  focus: number;
}

export interface Viewport {
  w: number;
  h: number;
}

export const COMPACT_BREAKPOINT = 900;

/** Vertical gap between stacked layers when fully exploded (model px). */
export function layerLift(index: number, spec: LayerSpec): number {
  return spec.explode.dz + index * 0.5;
}

/** Centre of a layer once exploded, in model coordinates. */
export function layerCentre(index: number): { x: number; y: number; z: number } {
  const spec = LAYERS[index] ?? LAYERS[0];
  if (!spec) return { x: MODEL_SIZE.w / 2, y: MODEL_SIZE.h / 2, z: 0 };
  return {
    x: spec.rect.x + spec.rect.w / 2 + spec.explode.dx,
    y: spec.rect.y + spec.rect.h / 2 + spec.explode.dy,
    z: layerLift(index, spec),
  };
}

const STACK_HEIGHT = Math.max(...LAYERS.map((l) => l.explode.dz));

/** Rough projected footprint of the exploded stack (rotated 32°, tilted 58°). */
const EXPLODED_FOOTPRINT = { w: 1450, h: 1270 };

export function computePose(state: ModelState, viewport: Viewport, previous?: Pose): Pose {
  const compact = viewport.w <= COMPACT_BREAKPOINT;
  const { w: vw, h: vh } = viewport;
  const centre = { px: MODEL_SIZE.w / 2, py: MODEL_SIZE.h / 2 };

  const overviewScale = compact
    ? Math.min((vw * 0.98) / EXPLODED_FOOTPRINT.w, (vh * 0.46) / EXPLODED_FOOTPRINT.h)
    : Math.min((vw * 0.5) / EXPLODED_FOOTPRINT.w, (vh * 0.7) / EXPLODED_FOOTPRINT.h);

  switch (state.mode) {
    case 'hero': {
      const scale = compact
        ? Math.min((vw * 0.81) / MODEL_SIZE.w, (vh * 0.35) / MODEL_SIZE.h)
        : Math.min((vw * 0.428) / MODEL_SIZE.w, (vh * 0.5) / MODEL_SIZE.h);
      return {
        tx: compact ? 0 : vw * 0.207,
        ty: compact ? vh * 0.105 : -vh * 0.01,
        scale,
        rx: compact ? 5 : 7,
        ry: compact ? -3 : -15,
        rz: compact ? 0 : 1,
        ...centre,
        pz: 0,
        explode: 0,
        ghost: 0,
        opacity: 1,
      };
    }
    case 'overview':
      return {
        tx: compact ? 0 : vw * 0.06,
        ty: compact ? vh * 0.1 : -vh * 0.01,
        scale: overviewScale,
        rx: 58,
        ry: 0,
        rz: -32,
        ...centre,
        pz: STACK_HEIGHT / 2,
        explode: 1,
        ghost: 0,
        opacity: 1,
      };
    case 'focus': {
      const focus = Math.min(Math.max(state.focus, 0), LAYERS.length - 1);
      const c = layerCentre(focus);
      return {
        tx: compact ? 0 : -vw * 0.03,
        ty: compact ? -vh * 0.15 : vh * 0.03,
        scale: overviewScale * (compact ? 1.05 : 1.16),
        rx: 54,
        ry: 0,
        rz: -30 + (focus - 3) * 1.5,
        px: c.x,
        py: c.y,
        pz: c.z,
        explode: 1,
        ghost: 1,
        opacity: 1,
      };
    }
    case 'hidden':
    default: {
      const base = previous ?? computePose({ mode: 'overview', focus: 0 }, viewport);
      return { ...base, ty: base.ty + vh * 0.06, scale: base.scale * 0.9, ghost: 0, opacity: 0 };
    }
  }
}
