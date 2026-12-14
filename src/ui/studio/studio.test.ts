import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { keepDraft, openDraft, noteText, flowers, type StudioDraft } from './draft';
import { roomView } from './roomView';

let stored: string | null = null;
beforeEach(() => {
  stored = null;
  vi.stubGlobal('sessionStorage', {
    getItem: () => stored,
    setItem: (_: string, data: string) => {
      stored = data;
    },
  });
});
afterEach(() => vi.unstubAllGlobals());

it('carries a custom drawing, flower, light and note through project page visits', () => {
  const memory: StudioDraft = {
    flower: 0,
    ink: 3,
    strokes: [
      {
        ink: 2,
        points: [
          [11, 72],
          [28, 65],
        ],
      },
    ],
    note: 'An evening with Bean',
    morning: true,
    pets: 2,
  };
  keepDraft(memory);
  expect(openDraft()).toEqual(memory);
  expect(noteText(openDraft())).toBe(memory.note);
});

it('falls back to the selected flower’s example for a blank note', () => {
  const d = openDraft();
  for (const [flower, { phrase }] of flowers.entries()) {
    expect(noteText({ ...d, flower, note: '  ' })).toBe(phrase);
  }
});

it('keeps a deliberately cleared drawing distinct from the original cat', () => {
  const fresh = openDraft();
  expect(fresh.strokes).toBeNull();
  keepDraft({ ...fresh, strokes: [] });
  expect(openDraft().strokes).toEqual([]);
});

it('ignores malformed strokes without losing a valid note', () => {
  stored = JSON.stringify({
    flower: 99,
    ink: -1,
    note: 'Save me',
    strokes: [{ ink: 0, points: [[5000, -4]] }],
  });
  expect(openDraft()).toMatchObject({ flower: 1, ink: 0, note: 'Save me', strokes: null });
});

it('leaves the example available when browser storage is blocked', () => {
  vi.stubGlobal('sessionStorage', undefined);
  const draft = openDraft();
  expect(() => keepDraft(draft)).not.toThrow();
  expect(noteText(draft)).toBe(flowers[1].phrase);
});

it('keeps the frame, flower, cat and toy reachable across viewport crops', () => {
  for (const [width, height] of [
    [320, 398],
    [390, 463],
    [820, 930],
    [821, 1170],
    [1024, 1174],
    [1440, 708],
    [2400, 540],
  ]) {
    const { items } = roomView(width, height, width <= 820);
    for (const { style } of items) {
      expect(style.left).toBeGreaterThanOrEqual(0);
      expect(style.top).toBeGreaterThanOrEqual(0);
      expect(style.left + style.width).toBeLessThanOrEqual(width);
      expect(style.top + style.height).toBeLessThanOrEqual(height);
      expect(Math.min(style.width, style.height)).toBeGreaterThanOrEqual(44);
    }
  }
});
