import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DampedValues, smoothDamp } from '../src/lib/spring.ts';

test('smoothDamp converges on the target without overshooting', () => {
  // Arrange
  let state = { value: 0, velocity: 0 };
  let max = 0;
  // Act
  for (let i = 0; i < 240; i += 1) {
    state = smoothDamp(state, 100, 0.3, 1 / 60);
    max = Math.max(max, state.value);
  }
  // Assert
  assert.ok(Math.abs(state.value - 100) < 0.01);
  assert.ok(max <= 100);
});

test('DampedValues reports motion until every value settles', () => {
  const values = new DampedValues({ a: 0, b: 1 }, 0.2);
  values.setTargets({ a: 1 });
  assert.equal(values.step(1 / 60), true);
  let frames = 0;
  while (values.step(1 / 60) && frames < 1000) frames += 1;
  assert.ok(frames < 1000);
  assert.equal(values.get('a'), 1);
  assert.equal(values.get('b'), 1);
});

test('DampedValues.snap jumps straight to the targets', () => {
  const values = new DampedValues({ x: 0 });
  values.setTargets({ x: 5 });
  values.snap();
  assert.equal(values.get('x'), 5);
  assert.equal(values.step(1 / 60), false);
});
