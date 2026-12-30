import type { CarSpec } from './types';

// Shared links retain "original" as the selected car's default finish.
export type ActiveBodyColor = 'original' | string;

type Finish = { name: string; hex: string };
export const pearlWhite = { name: 'Pearl White', hex: '#f3f3ee' };
export const champagne = { name: 'Champagne', hex: '#d1b78d' };
const colors = {
  champagne,
  pearlWhite,
  yellow: { name: 'Giallo', hex: '#edba20' },
  graphite: { name: 'Graphite', hex: '#3f464e' },
  silver: { name: 'Silver', hex: '#b6babd' },
  bordeaux: { name: 'Bordeaux', hex: '#702c43' },
  ivory: { name: 'Ivory', hex: '#e9e1ce' },
  white: { name: 'Alpine White', hex: '#e3e5e1' },
  orange: { name: 'Tangerine', hex: '#e96920' },
  black: { name: 'Obsidian', hex: '#191c23' },
  red: { name: 'Signal Red', hex: '#c52b2a' },
  gold: { name: 'Champagne', hex: '#b7a17b' },
  blue: { name: 'Midnight Blue', hex: '#182f55' },
  emerald: { name: 'Emerald', hex: '#145446' },
  purple: { name: 'Midnight Purple', hex: '#482f63' },
  gulf: { name: 'Glacier Blue', hex: '#91c2da' },
  titanium: { name: 'Titanium', hex: '#848789' },
  violet: { name: 'Viola', hex: '#68337d' },
  pacific: { name: 'Pacific Blue', hex: '#174996' },
  speed: { name: 'Speed Yellow', hex: '#f3c322' },
  burgundy: { name: 'Oxblood', hex: '#6c2029' },
} satisfies Record<string, Finish>;

// The model's original finish always leads. Key by model, independent of the picker order.
const alternatives: Record<string, (keyof typeof colors)[]> = {
  'ferrari-f120-f40.glb': ['yellow', 'graphite'],
  'mercedes-benz-w198-300-sl.glb': ['silver', 'burgundy', 'ivory'],
  'toyota-a80-supra.glb': ['white', 'orange', 'black'],
  'porsche-930-911-rwb.glb': ['ivory', 'purple'],
  'bmw-e30-m3.glb': ['red', 'white', 'black'],
  'datsun-s30-280z.glb': ['gold', 'blue'],
  'audi-r8.glb': ['titanium', 'pacific'],
  'porsche-930-turbo-1975.glb': ['red', 'silver', 'emerald'],
  'bmw-g82-m4-adro.glb': ['bordeaux', 'emerald', 'silver'],
  'mazda-mx5-na.glb': ['red', 'gulf'],
  'toyota-gr-supra.glb': ['red', 'graphite'],
  'porsche-992-gt3-rs.glb': ['champagne'],
  'porsche-992-911-gt3.glb': ['speed', 'silver', 'white'],
  'lamborghini-aventador.glb': ['orange', 'violet', 'black'],
  'nissan-r35-aimgain.glb': ['purple', 'pacific', 'black'],
  'lamborghini-countach-5000qv.glb': ['pearlWhite', 'black', 'bordeaux'],
};

export function paintChoices(car: CarSpec) {
  const extra = car.fixedLivery ? [] : (alternatives[car.file] ?? []);
  return [
    { ...car.defaultPaint, value: 'original' },
    ...extra.map((key) => ({ ...colors[key], value: colors[key].hex })),
  ];
}

const previous: Finish[] = [
  { hex: '#285c54', name: 'Deep Jade' },
  { hex: '#365d7b', name: 'Atlantic Blue' },
  { hex: '#ad6748', name: 'Burnt Copper' },
  { hex: '#d4ab42', name: 'Golden Yellow' },
];

export function paintFinish(car: CarSpec, color: ActiveBodyColor) {
  if (color === 'original' || car.fixedLivery) return car.defaultPaint;
  return (
    [car.defaultPaint, ...Object.values(colors), ...previous].find((f) => f.hex === color) ?? {
      hex: color,
      name: 'Custom',
    }
  );
}

export function parseScenePaint(value: string | null): ActiveBodyColor | null {
  if (value === 'original') return value;
  return value && /^#[0-9a-f]{6}$/i.test(value) ? value.toLowerCase() : null;
}
