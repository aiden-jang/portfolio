import { describe, expect, it } from 'vitest';
import { CARS } from './config';
import { paintChoices, paintFinish, parseScenePaint } from './paint';

describe('garage finishes', () => {
  it('gives each car a distinct default without a white finish', () => {
    expect(new Set(CARS.map(({ defaultPaint }) => defaultPaint.hex)).size).toBe(CARS.length);
    for (const { defaultPaint } of CARS) {
      expect(defaultPaint.name).not.toMatch(/white/i);
      const rgb = defaultPaint.hex.match(/[a-f0-9]{2}/g)!.map((channel) => parseInt(channel, 16));
      expect(Math.min(...rgb)).toBeLessThan(190);
    }
  });

  it('keeps each livery intact and offers a short, distinct selection for every other model', () => {
    for (const car of CARS) {
      const choices = paintChoices(car);
      if (car.fixedLivery) expect(choices).toHaveLength(1);
      else if (car === CARS[18])
        expect(choices.map((choice) => choice.name)).toEqual(['RS Heritage Livery', 'Champagne']);
      else expect([3, 4]).toContain(choices.length);
      for (const choice of choices) {
        expect(choice.hex).toMatch(/^#[0-9a-f]{6}$/);
        expect(paintFinish(car, choice.value).name).toBe(choice.name);
      }
      expect(new Set(choices.map(({ hex }) => hex)).size).toBe(choices.length);
      expect(choices[0]).toMatchObject({ ...car.defaultPaint, value: 'original' });
    }
  });

  it('offers a distinct set of alternatives for each paintable model', () => {
    const extras = CARS.filter((car) => !car.fixedLivery).map((car) =>
      paintChoices(car)
        .slice(1)
        .map((c) => c.hex)
        .sort()
        .join(','),
    );
    expect(new Set(extras).size).toBe(extras.length);
    expect(paintChoices(CARS[0]).map((c) => c.name)).toEqual(['Ferrari Red', 'Giallo', 'Graphite']);
    expect(paintFinish(CARS[0], '#702c43').name).toBe('Bordeaux');
  });

  it('keeps older hex links usable even when they leave the visible palette', () => {
    for (const hex of ['#ff6b1c', '#b00020', '#f5f1e8', '#163a8a']) {
      expect(parseScenePaint(hex)).toBe(hex);
      expect(paintFinish(CARS[0], hex)).toEqual({ hex, name: 'Custom' });
    }
    expect(parseScenePaint('#ABC123')).toBe('#abc123');
    expect(parseScenePaint('original')).toBe('original');
    for (const invalid of [null, '', 'red', '#abc', '#1234567', 'url(example.com)'])
      expect(parseScenePaint(invalid)).toBeNull();
  });
});
