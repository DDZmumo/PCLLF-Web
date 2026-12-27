/**
 * Critically damped smoothing (the "SmoothDamp" integrator).
 * It is frame-rate independent, never overshoots and can be retargeted mid-flight,
 * which keeps scroll-driven camera moves interruptible.
 */
export interface DampState {
  value: number;
  velocity: number;
}

export function smoothDamp(state: DampState, target: number, smoothTime: number, dt: number): DampState {
  const time = Math.max(0.0001, smoothTime);
  const omega = 2 / time;
  const x = omega * dt;
  const exp = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x);
  const change = state.value - target;
  const temp = (state.velocity + omega * change) * dt;
  const velocity = (state.velocity - omega * temp) * exp;
  let value = target + (change + temp) * exp;
  // Prevent overshoot when the step lands past the target.
  if ((target - state.value > 0) === (value > target)) {
    return { value: target, velocity: 0 };
  }
  if (!Number.isFinite(value)) value = target;
  return { value, velocity };
}

/** A bag of named values that glide toward their targets. */
export class DampedValues<K extends string> {
  private readonly states = new Map<K, DampState>();
  private readonly targets = new Map<K, number>();
  private readonly smoothTime: number;

  constructor(initial: Record<K, number>, smoothTime = 0.42) {
    this.smoothTime = smoothTime;
    for (const key of Object.keys(initial) as K[]) {
      this.states.set(key, { value: initial[key], velocity: 0 });
      this.targets.set(key, initial[key]);
    }
  }

  setTargets(targets: Partial<Record<K, number>>): void {
    for (const key of Object.keys(targets) as K[]) {
      const value = targets[key];
      if (value !== undefined) this.targets.set(key, value);
    }
  }

  /** Jumps straight to the targets (reduced motion, first paint). */
  snap(): void {
    for (const [key, target] of this.targets) this.states.set(key, { value: target, velocity: 0 });
  }

  get(key: K): number {
    return this.states.get(key)?.value ?? 0;
  }

  /** Advances every value; returns true while anything is still moving. */
  step(dt: number, epsilon = 0.0005): boolean {
    let moving = false;
    for (const [key, state] of this.states) {
      const target = this.targets.get(key) ?? state.value;
      const next = smoothDamp(state, target, this.smoothTime, dt);
      if (Math.abs(next.value - target) > epsilon || Math.abs(next.velocity) > epsilon) moving = true;
      else {
        next.value = target;
        next.velocity = 0;
      }
      this.states.set(key, next);
    }
    return moving;
  }
}
