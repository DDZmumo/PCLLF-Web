import { clampStep } from './steps.ts';

export interface PagerOptions {
  count: number;
  onChange(index: number, previous: number): void;
}

/** Wheel distance (px) that counts as one deliberate step. */
const WHEEL_THRESHOLD = 46;
/** A pause this long between wheel events starts a new gesture. */
const GESTURE_GAP_MS = 190;
/** Minimum time between two steps. */
const STEP_COOLDOWN_MS = 620;
const SWIPE_THRESHOLD = 46;

type Direction = 1 | -1;

/** True when `target` sits inside a [data-scroll] box that can still scroll that way. */
export function canScrollInside(target: EventTarget | null, direction: Direction): boolean {
  let el = target instanceof Element ? target.closest<HTMLElement>('[data-scroll]') : null;
  while (el) {
    const room = el.scrollHeight - el.clientHeight;
    const overflow = getComputedStyle(el).overflowY;
    if (room > 2 && (overflow === 'auto' || overflow === 'scroll')) {
      if (direction > 0 && el.scrollTop < room - 2) return true;
      if (direction < 0 && el.scrollTop > 2) return true;
    }
    el = el.parentElement?.closest<HTMLElement>('[data-scroll]') ?? null;
  }
  return false;
}

function isTypingTarget(target: EventTarget | null): boolean {
  return target instanceof HTMLElement && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));
}

/**
 * Segmented scrolling: every wheel flick, swipe or key press moves exactly one step.
 * Trackpad inertia is absorbed by treating a burst of wheel events as one gesture.
 */
export class Pager {
  index = 0;
  private readonly count: number;
  private readonly onChange: PagerOptions['onChange'];
  private accumulated = 0;
  private lastWheel = 0;
  private lastStep = -Infinity;
  private lastDirection: Direction | null = null;
  private gestureUsed = false;
  private peakDelta = 0;
  private touch: { x: number; y: number; scroller: HTMLElement | null; scrollTop: number } | null = null;

  constructor(options: PagerOptions) {
    this.count = options.count;
    this.onChange = options.onChange;
    window.addEventListener('wheel', this.handleWheel, { passive: false });
    window.addEventListener('touchstart', this.handleTouchStart, { passive: true });
    window.addEventListener('touchmove', this.handleTouchMove, { passive: false });
    window.addEventListener('touchend', this.handleTouchEnd, { passive: true });
    window.addEventListener('keydown', this.handleKey);
  }

  go(index: number, force = false): void {
    const next = clampStep(index, this.count);
    if (next === this.index && !force) return;
    const previous = this.index;
    this.index = next;
    this.lastStep = performance.now();
    this.onChange(next, previous);
  }

  step(direction: Direction): void {
    this.go(this.index + direction);
  }

  private readonly handleWheel = (event: WheelEvent): void => {
    if (event.ctrlKey) return; // pinch-zoom
    const raw = Math.abs(event.deltaY) >= Math.abs(event.deltaX) ? event.deltaY : 0;
    if (raw === 0) return;
    const delta = event.deltaMode === 1 ? raw * 16 : event.deltaMode === 2 ? raw * window.innerHeight : raw;
    const direction: Direction = delta > 0 ? 1 : -1;
    if (canScrollInside(event.target, direction)) return;
    event.preventDefault();

    const now = performance.now();
    const gap = now - this.lastWheel;
    this.lastWheel = now;
    const magnitude = Math.abs(delta);

    const reversed = this.lastDirection !== null && direction !== this.lastDirection;
    this.lastDirection = direction;
    if (gap > GESTURE_GAP_MS || reversed) {
      this.accumulated = 0;
      this.gestureUsed = false;
      this.peakDelta = 0;
    } else if (this.gestureUsed) {
      // Inside a gesture that already stepped: only a fresh, stronger push may step again.
      const renewed = magnitude > this.peakDelta * 1.6 && now - this.lastStep > STEP_COOLDOWN_MS;
      this.peakDelta = Math.max(this.peakDelta * 0.92, magnitude);
      if (!renewed) return;
      this.accumulated = 0;
    }
    this.peakDelta = Math.max(this.peakDelta, magnitude);

    if (Math.sign(this.accumulated) !== direction) this.accumulated = 0;
    this.accumulated += delta;
    if (Math.abs(this.accumulated) < WHEEL_THRESHOLD || (!reversed && now - this.lastStep < STEP_COOLDOWN_MS)) return;
    this.accumulated = 0;
    this.gestureUsed = true;
    this.step(direction);
  };

  private readonly handleTouchStart = (event: TouchEvent): void => {
    const t = event.touches[0];
    if (!t || event.touches.length > 1) {
      this.touch = null;
      return;
    }
    const scroller = event.target instanceof Element ? event.target.closest<HTMLElement>('[data-scroll]') : null;
    this.touch = { x: t.clientX, y: t.clientY, scroller, scrollTop: scroller?.scrollTop ?? 0 };
  };

  private readonly handleTouchMove = (event: TouchEvent): void => {
    const t = event.touches[0];
    if (!this.touch || !t) return;
    const dy = this.touch.y - t.clientY;
    if (Math.abs(dy) < 4) return;
    const direction: Direction = dy > 0 ? 1 : -1;
    // Let inner panels scroll natively; otherwise stop the page from rubber-banding.
    if (!canScrollInside(event.target, direction) && event.cancelable) event.preventDefault();
  };

  private readonly handleTouchEnd = (event: TouchEvent): void => {
    const start = this.touch;
    this.touch = null;
    const t = event.changedTouches[0];
    if (!start || !t) return;
    const dx = start.x - t.clientX;
    const dy = start.y - t.clientY;
    if (Math.abs(dy) < SWIPE_THRESHOLD || Math.abs(dy) < Math.abs(dx) * 1.2) return;
    // A swipe that scrolled an inner panel belongs to that panel.
    if (start.scroller && Math.abs(start.scroller.scrollTop - start.scrollTop) > 1) return;
    const direction: Direction = dy > 0 ? 1 : -1;
    if (canScrollInside(event.target, direction)) return;
    if (performance.now() - this.lastStep < STEP_COOLDOWN_MS * 0.6) return;
    this.step(direction);
  };

  private readonly handleKey = (event: KeyboardEvent): void => {
    if (event.altKey || event.ctrlKey || event.metaKey || isTypingTarget(event.target)) return;
    const onControl = event.target instanceof HTMLElement && /^(BUTTON|A)$/.test(event.target.tagName);
    let handled = true;
    switch (event.key) {
      case 'ArrowDown':
      case 'ArrowRight':
      case 'PageDown':
        this.step(1);
        break;
      case 'ArrowUp':
      case 'ArrowLeft':
      case 'PageUp':
        this.step(-1);
        break;
      case ' ':
        if (onControl) handled = false;
        else this.step(event.shiftKey ? -1 : 1);
        break;
      case 'Home':
        this.go(0);
        break;
      case 'End':
        this.go(this.count - 1);
        break;
      default:
        handled = false;
    }
    if (handled) event.preventDefault();
  };
}
