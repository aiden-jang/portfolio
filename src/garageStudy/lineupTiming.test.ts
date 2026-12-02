import { describe, expect, it } from 'vitest';
import { LINEUP_OPENING_END, readLineupPosition, writeCameraLink } from './lineupTiming';

describe('Lineup shot links', () => {
  it('keeps an existing glide link at the same point in the close shot', () => {
    const position = readLineupPosition(new URLSearchParams('glide=0.48'));
    expect((position - LINEUP_OPENING_END) / (1 - LINEUP_OPENING_END)).toBeCloseTo(0.48);
  });

  it('round-trips a shot in the wide opening', () => {
    const params = new URLSearchParams();
    const position = LINEUP_OPENING_END * 0.75;
    writeCameraLink(params, 'glide', position, true);
    expect(params.has('opening')).toBe(true);
    expect(readLineupPosition(params)).toBeCloseTo(position);
  });
});
