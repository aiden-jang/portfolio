// @vitest-environment jsdom
import { expect, it } from 'vitest';
import { createWheelFollow } from './wheelFollow';

it('softens wheel jumps, reverses immediately and settles without slowing fine input', () => {
  const follow = createWheelFollow();
  expect(follow.sample(80, 0)).toBe(80);
  follow.wheel(new WheelEvent('wheel', { deltaY: 100 }), 1);
  const first = follow.sample(180, 16);
  expect(first).toBeGreaterThan(80);
  expect(first).toBeLessThan(140);
  follow.wheel(new WheelEvent('wheel', { deltaY: -100 }), 17);
  expect(follow.sample(80, 32)).toBeLessThan(first);
  expect(follow.sample(80, 180)).toBe(80);
  follow.wheel(new WheelEvent('wheel', { deltaY: 4 }), 181);
  expect(follow.sample(84, 196)).toBe(84);
  expect(follow.sample(184, 500)).toBe(184);
});

it('finishes a discrete tick within 80ms without carrying lag into the next gesture', () => {
  const follow = createWheelFollow();
  follow.sample(0, 0);
  follow.wheel(new WheelEvent('wheel', { deltaY: 120 }), 5);
  const samples = [16, 32, 48, 64, 80].map((now) => follow.sample(120, now));
  expect(samples[0]).toBeGreaterThan(0);
  expect(samples[0]).toBeLessThan(60);
  expect(samples.at(-1)).toBe(120);
  expect(samples).toEqual([...samples].sort((a, b) => a - b));
  expect(follow.sample(240, 81)).toBe(240);
});

it('does not add a second tail to a continuous pixel gesture or a page jump', () => {
  const follow = createWheelFollow();
  let position = 0;
  follow.sample(position, 0);
  for (const [i, deltaY] of [6, 22, 46, 80, 42, 21, 6, 1].entries()) {
    const now = 16 * (i + 1);
    follow.wheel(new WheelEvent('wheel', { deltaY }), now - 2);
    position += deltaY;
    expect(follow.sample(position, now)).toBe(position);
  }
  follow.wheel(new WheelEvent('wheel', { deltaY: 120 }), 205);
  expect(follow.sample(4000, 216)).toBe(4000);
});

it('spreads a large tick after a tiny movement and follows the next fine step without snapping', () => {
  const follow = createWheelFollow();
  follow.sample(0, 0);
  follow.wheel(new WheelEvent('wheel', { deltaY: 1 }), 1);
  expect(follow.sample(1, 8)).toBe(1);
  follow.wheel(new WheelEvent('wheel', { deltaY: 72 }), 16);
  const first = follow.sample(73, 24);
  expect(first).toBeGreaterThan(1);
  expect(first).toBeLessThan(37);
  follow.wheel(new WheelEvent('wheel', { deltaY: 2 }), 30);
  const second = follow.sample(75, 40);
  expect(second).toBeGreaterThan(first);
  expect(second).toBeLessThan(65);
  expect(follow.sample(75, 88)).toBe(75);
});

it('keeps repeated wheel notches within one step and reverses without a forward kick', () => {
  const follow = createWheelFollow();
  follow.sample(0, 0);
  let shown = 0;
  for (let i = 1; i <= 5; i++) {
    follow.wheel(new WheelEvent('wheel', { deltaMode: 1, deltaY: 3 }), i * 16);
    shown = follow.sample(90 * i, i * 16 + 4);
    expect(90 * i - shown).toBeLessThan(90);
  }
  follow.wheel(new WheelEvent('wheel', { deltaMode: 1, deltaY: -3 }), 96);
  expect(follow.sample(360, 100)).toBeLessThan(shown);
});
