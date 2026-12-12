import { kamchatkaExample as event } from '../../data/kamchatkaExample';
import { clamp, lerp } from '../../math';

const [usgs, emsc] = event.sources;

// The north-up plot uses the local bearing, with the baseline length measured by the app.
const latitude = ((usgs.lat + emsc.lat) / 2) * (Math.PI / 180);
const east = (usgs.lon - emsc.lon) * Math.cos(latitude);
const bearing = Math.atan2(east, usgs.lat - emsc.lat);
export const grid = { spacing: 60, kilometres: 1.5 };
const radius = (event.difference.kilometres * grid.spacing) / (2 * grid.kilometres);
export const depthY = (km: number) => -198 + (420 * km) / 80;

export const reportPoints = event.sources.map((report, i) => {
  const direction = i === 0 ? 1 : -1;
  return {
    ...report,
    color: i === 0 ? '#a6eaf1' : '#ffbc86',
    time: report.origin.slice(11, -1),
    receive: { x: -150 * direction, y: 71 },
    match: {
      x: direction * radius * Math.sin(bearing),
      y: -direction * radius * Math.cos(bearing),
    },
    retain: { x: 30, y: depthY(report.depthKm) },
  };
});

export function ease(t: number, start: number, end: number) {
  const u = clamp((t - start) / (end - start), 0, 1);
  return u * u * (3 - 2 * u);
}

export const steps = ['receive', 'match', 'retain'] as const;
export type Step = (typeof steps)[number];

export function stepProgress(progress: number) {
  const t = clamp(progress, 0, 1);
  const match = ease(t, 0.2, 0.38);
  const retain = ease(t, 0.59, 0.78);
  const active = retain >= 0.5 ? 2 : match >= 0.5 ? 1 : 0;
  const from = t < 0.5 ? 'receive' : 'match';
  const to = t < 0.5 ? 'match' : 'retain';
  const amount = t < 0.5 ? match : retain;
  const points = reportPoints.map((source) => {
    if (amount === 0) return source[from];
    if (amount === 1) return source[to];
    return {
      x: lerp(source[from].x, source[to].x, amount),
      y: lerp(source[from].y, source[to].y, amount),
    };
  });
  return {
    t,
    active,
    points,
    plot: match + retain,
    headline: ease(match, 0.04, 0.53) + ease(retain, 0.04, 0.53),
    copy: ease(match, 0.47, 0.96) + ease(retain, 0.47, 0.96),
  };
}
