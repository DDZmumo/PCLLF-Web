import { h, prefersReducedMotion, s } from '../lib/dom.ts';
import { DampedValues } from '../lib/spring.ts';
import { LAYERS, MODEL_SIZE } from '../data/layers.ts';
import { buildLayer, type LayerElements } from './mockup.ts';
import { computePose, layerLift, type ModelState, type Pose, type PoseKey } from './poses.ts';

type OrbitKey = 'drx' | 'drz' | 'prx' | 'pry';

export interface ModelCallbacks {
  /** A layer (or its label) was clicked in the exploded view. */
  onSelectLayer?(index: number): void;
  /** The assembled launcher was clicked on the prologue. */
  onActivate(): void;
}

const GHOST_OPACITY = 0.14;
const DRAG_THRESHOLD = 5;

/**
 * Drives the CSS-3D launcher: one rig (position + scale), one model (rotation + pivot)
 * and seven flat layers that lift apart. Everything is retargetable mid-flight.
 */
export class LauncherModel {
  readonly stage: HTMLElement;
  private readonly rig: HTMLElement;
  private readonly model: HTMLElement;
  private readonly layers: LayerElements[];
  private readonly leaderSvg: SVGSVGElement;
  private readonly labels: HTMLElement[];
  private readonly pose: DampedValues<PoseKey>;
  private readonly orbit = new DampedValues<OrbitKey>({ drx: 0, drz: 0, prx: 0, pry: 0 }, 0.14);
  private state: ModelState = { mode: 'hero', focus: 0 };
  private panel: HTMLElement | null = null;
  private raf = 0;
  private lastTime = 0;
  private hovered = -1;
  private drag: { x: number; y: number; rx: number; rz: number; moved: boolean } | null = null;
  private suppressClick = false;
  private readonly callbacks: ModelCallbacks;

  constructor(host: HTMLElement, preview: HTMLElement, callbacks: ModelCallbacks) {
    this.callbacks = callbacks;
    const layers = callbacks.onSelectLayer ? LAYERS : [];
    this.layers = layers.map((spec, i) => buildLayer(spec, i));
    this.model = h('div.model', { style: `width:${MODEL_SIZE.w}px;height:${MODEL_SIZE.h}px` }, ...this.layers.map((l) => l.root), preview);
    preview.addEventListener('click', () => {
      if (!this.suppressClick && this.state.mode === 'hero') callbacks.onActivate();
    });
    this.rig = h('div.rig', {}, this.model);
    this.leaderSvg = s('svg', { class: 'leaders', 'aria-hidden': 'true' });
    this.labels = layers.map((spec, i) =>
      h(
        'button.scene-label',
        { type: 'button', 'data-index': i, tabindex: -1 },
        h('span.scene-label-code', {}, spec.code),
        h('span.scene-label-name', {}, spec.name),
        h('span.scene-label-en', {}, spec.en),
      ),
    );
    this.stage = h('div.stage', { 'data-mode': 'hero' }, this.rig, this.leaderSvg, h('div.scene-labels', {}, ...this.labels));
    host.append(this.stage);

    const initial = computePose(this.state, this.viewport());
    this.pose = new DampedValues<PoseKey>(initial, 0.5);
    this.bindEvents();
    this.render();
  }

  /** The inspector panel the focus leader points at. */
  setPanel(panel: HTMLElement | null): void {
    this.panel = panel;
  }

  setState(state: ModelState, instant = false): void {
    if (state.mode === 'hidden' && this.state.mode === 'hidden') return;
    const previous: Pose = {
      tx: this.pose.get('tx'),
      ty: this.pose.get('ty'),
      scale: this.pose.get('scale'),
      rx: this.pose.get('rx'),
      ry: this.pose.get('ry'),
      rz: this.pose.get('rz'),
      px: this.pose.get('px'),
      py: this.pose.get('py'),
      pz: this.pose.get('pz'),
      explode: this.pose.get('explode'),
      ghost: this.pose.get('ghost'),
      opacity: this.pose.get('opacity'),
    };
    const modeChanged = state.mode !== this.state.mode;
    this.state = state;
    this.pose.setTargets(computePose(state, this.viewport(), state.mode === 'hidden' && modeChanged ? previous : undefined));
    this.orbit.setTargets({ drx: 0, drz: 0 });
    this.stage.dataset.mode = state.mode;
    this.layers.forEach((layer, i) => layer.root.classList.toggle('is-focus', state.mode === 'focus' && i === state.focus));
    if (instant || prefersReducedMotion()) {
      this.pose.snap();
      this.orbit.snap();
    }
    this.kick();
  }

  resize(): void {
    if (this.state.mode !== 'hidden') this.pose.setTargets(computePose(this.state, this.viewport()));
    if (prefersReducedMotion()) this.pose.snap();
    this.kick();
  }

  private viewport() {
    return { w: window.innerWidth, h: window.innerHeight };
  }

  private kick(): void {
    if (this.raf) return;
    this.stage.style.visibility = 'visible';
    this.lastTime = performance.now();
    this.raf = requestAnimationFrame(this.frame);
  }

  private readonly frame = (time: number): void => {
    const dt = Math.min(1 / 30, Math.max(0.001, (time - this.lastTime) / 1000));
    this.lastTime = time;
    const moving = this.pose.step(dt);
    const orbiting = this.orbit.step(dt, 0.01);
    this.render();
    if (moving || orbiting || this.drag) {
      this.raf = requestAnimationFrame(this.frame);
      return;
    }
    this.raf = 0;
    if (this.pose.get('opacity') < 0.01) this.stage.style.visibility = 'hidden';
  };

  private render(): void {
    const p = (k: PoseKey) => this.pose.get(k);
    const o = (k: OrbitKey) => this.orbit.get(k);
    const explode = p('explode');
    const ghost = p('ghost');

    this.stage.style.opacity = p('opacity').toFixed(3);
    this.stage.style.setProperty('--explode', explode.toFixed(3));
    this.rig.style.transform = `translate3d(${p('tx').toFixed(1)}px, ${p('ty').toFixed(1)}px, 0) scale(${p('scale').toFixed(4)})`;
    const rx = p('rx') + o('drx') + o('prx');
    const ry = p('ry') + o('pry');
    const rz = p('rz') + o('drz');
    const tx = MODEL_SIZE.w / 2 - p('px');
    const ty = MODEL_SIZE.h / 2 - p('py');
    this.model.style.transform = `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) rotateZ(${rz.toFixed(2)}deg) translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, ${(-p('pz')).toFixed(1)}px)`;

    LAYERS.forEach((spec, i) => {
      const layer = this.layers[i];
      if (!layer) return;
      const e = explode;
      const z = i * 1.5 + layerLift(i, spec) * e;
      layer.root.style.transform = `translate3d(${(spec.explode.dx * e).toFixed(1)}px, ${(spec.explode.dy * e).toFixed(1)}px, ${z.toFixed(1)}px)`;
      const focused = this.state.mode === 'focus' && i === this.state.focus;
      const hoverDim = this.hovered >= 0 && this.hovered !== i && this.state.mode === 'overview' ? 0.4 : 1;
      const opacity = (focused ? 1 : 1 - (1 - GHOST_OPACITY) * ghost) * hoverDim;
      layer.root.style.opacity = opacity.toFixed(3);
    });

    this.renderLeaders(explode);
  }

  private renderLeaders(explode: number): void {
    const showLabels = this.state.mode === 'overview' && explode > 0.6 && window.innerWidth > 900;
    const showFocus = this.state.mode === 'focus' && explode > 0.6 && this.panel && this.panel.offsetParent !== null;
    if (this.stage.classList.contains('show-labels') !== showLabels) {
      this.stage.classList.toggle('show-labels', showLabels);
      this.labels.forEach((label) => { label.tabIndex = showLabels ? 0 : -1; });
    }
    if (!showLabels && !showFocus) {
      if (this.leaderSvg.childElementCount) this.leaderSvg.replaceChildren();
      return;
    }

    const paths: SVGElement[] = [];
    if (showLabels) {
      const anchors = this.layers.map((l) => centreOf(l.anchorRight));
      const maxX = Math.max(...anchors.map((a) => a.x));
      const labelX = Math.min(maxX + 56, window.innerWidth - 230);
      const order = anchors.map((a, i) => ({ ...a, i })).sort((a, b) => a.y - b.y);
      let lastY = -Infinity;
      for (const anchor of order) {
        const y = Math.max(anchor.y, lastY + 34);
        lastY = y;
        const label = this.labels[anchor.i];
        if (!label) continue;
        label.style.transform = `translate3d(${labelX.toFixed(1)}px, ${(y - 14).toFixed(1)}px, 0)`;
        const active = this.hovered === anchor.i;
        paths.push(
          s('path', {
            d: `M${anchor.x.toFixed(1)},${anchor.y.toFixed(1)} L${(labelX - 18).toFixed(1)},${y.toFixed(1)} L${(labelX - 4).toFixed(1)},${y.toFixed(1)}`,
            class: active ? 'leader is-active' : 'leader',
          }),
          s('circle', { cx: anchor.x.toFixed(1), cy: anchor.y.toFixed(1), r: 3.2, class: active ? 'leader-dot is-active' : 'leader-dot' }),
        );
      }
    }
    if (showFocus && this.panel) {
      const layer = this.layers[this.state.focus];
      if (layer) {
        const a = centreOf(layer.anchorRight);
        const box = this.panel.getBoundingClientRect();
        const tx = box.left - 1;
        const ty = box.top + 34;
        const elbow = Math.max(a.x + 24, tx - 46);
        paths.push(
          s('path', { d: `M${a.x.toFixed(1)},${a.y.toFixed(1)} L${elbow.toFixed(1)},${ty.toFixed(1)} L${tx.toFixed(1)},${ty.toFixed(1)}`, class: 'leader is-active' }),
          s('circle', { cx: a.x.toFixed(1), cy: a.y.toFixed(1), r: 9, class: 'leader-ring' }),
          s('circle', { cx: a.x.toFixed(1), cy: a.y.toFixed(1), r: 2.6, class: 'leader-dot is-active' }),
        );
      }
    }
    this.leaderSvg.replaceChildren(...paths);
  }

  private bindEvents(): void {
    const finePointer = window.matchMedia('(pointer: fine)');

    this.stage.addEventListener('pointerdown', (event) => {
      if (event.button !== 0 || this.state.mode === 'hidden') return;
      if ((event.target as Element).closest('.scene-label')) return;
      this.drag = { x: event.clientX, y: event.clientY, rx: this.orbit.get('drx'), rz: this.orbit.get('drz'), moved: false };
      this.suppressClick = false;
    });
    window.addEventListener('pointermove', (event) => {
      if (this.drag) {
        const dx = event.clientX - this.drag.x;
        const dy = event.clientY - this.drag.y;
        if (!this.drag.moved && Math.hypot(dx, dy) > DRAG_THRESHOLD) {
          this.drag.moved = true;
          this.stage.classList.add('is-dragging');
        }
        if (this.drag.moved) {
          this.orbit.setTargets({ drz: clamp(this.drag.rz + dx * 0.22, -50, 50), drx: clamp(this.drag.rx - dy * 0.16, -24, 22) });
          this.kick();
        }
        return;
      }
      if (!finePointer.matches || prefersReducedMotion() || this.state.mode === 'hidden') return;
      const nx = event.clientX / window.innerWidth - 0.5;
      const ny = event.clientY / window.innerHeight - 0.5;
      const strength = this.state.mode === 'hero' ? 1 : 0.45;
      this.orbit.setTargets({ pry: nx * 7 * strength, prx: -ny * 5 * strength });
      this.kick();
    });
    const endDrag = () => {
      if (!this.drag) return;
      this.suppressClick = this.drag.moved;
      this.drag = null;
      this.stage.classList.remove('is-dragging');
      this.kick();
    };
    window.addEventListener('pointerup', endDrag);
    window.addEventListener('pointercancel', endDrag);

    this.layers.forEach((layer, i) => {
      layer.root.addEventListener('click', () => {
        if (this.suppressClick) return;
        if (this.state.mode === 'hero') this.callbacks.onActivate();
        else if (this.state.mode === 'overview' || this.state.mode === 'focus') this.callbacks.onSelectLayer?.(i);
      });
      layer.root.addEventListener('pointerenter', () => this.setHover(i));
      layer.root.addEventListener('pointerleave', () => this.setHover(-1));
    });
    this.labels.forEach((label, i) => {
      label.addEventListener('click', () => this.callbacks.onSelectLayer?.(i));
      label.addEventListener('pointerenter', () => this.setHover(i));
      label.addEventListener('pointerleave', () => this.setHover(-1));
      label.addEventListener('focus', () => this.setHover(i));
      label.addEventListener('blur', () => this.setHover(-1));
    });
  }

  private setHover(index: number): void {
    if (this.hovered === index) return;
    this.hovered = index;
    this.labels.forEach((label, i) => label.classList.toggle('is-hover', i === index));
    this.layers.forEach((layer, i) => layer.root.classList.toggle('is-hover', i === index));
    this.render();
  }
}

function centreOf(el: Element): { x: number; y: number } {
  const r = el.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}
