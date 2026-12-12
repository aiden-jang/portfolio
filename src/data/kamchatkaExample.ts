// Recorded reports from the app's reconciliation fixture.
const usgsOrigin = '2026-08-17T12:38:03.466Z';
export const kamchatkaExample = {
  place: 'Off the east coast of Kamchatka',
  date: '17 Aug 2026',
  timestamp: usgsOrigin,
  time: '12:38 UTC',
  sources: [
    {
      name: 'USGS',
      origin: usgsOrigin,
      lat: 53.024,
      lon: 159.7106,
      reportId: 'usd0015edq',
      magnitude: 5.8,
      scale: 'mww',
      depthKm: 54.741,
    },
    {
      name: 'EMSC',
      origin: '2026-08-17T12:38:05.020Z',
      lat: 52.9722,
      lon: 159.6664,
      reportId: '20260817_0000423',
      magnitude: 5.8,
      scale: 'mw',
      depthKm: 71,
    },
  ],
  difference: { seconds: 1.554, kilometres: 6.48 },
  report: 'https://earthquake.usgs.gov/earthquakes/eventpage/usd0015edq',
} as const;

const [usgs, emsc] = kamchatkaExample.sources;
export const depthGap = Math.abs(usgs.depthKm - emsc.depthKm).toFixed(1);
