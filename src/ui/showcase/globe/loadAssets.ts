import { saveData } from '../../../hooks/saveData';
import type { Snapshot } from './data';
import { loadRecordedWeather } from './recordedWeatherAssets';

async function loadDetails(signal: AbortSignal) {
  const [recordedWeather, imagery] = await Promise.allSettled([
    loadRecordedWeather(signal),
    import('./satelliteSurface').then(({ loadSatellite }) => loadSatellite(signal)),
  ]);
  const weather = recordedWeather.status === 'fulfilled' ? recordedWeather.value : undefined;
  const satellite = imagery.status === 'fulfilled' ? imagery.value : undefined;
  return {
    weather,
    satellite,
    release() {
      weather?.radar.close();
      satellite?.terrain.dispose();
      satellite?.lights.dispose();
    },
  };
}

export type GlobeDetails = Awaited<ReturnType<typeof loadDetails>>;
export type GlobeLayers = { initial?: GlobeDetails; deferred?: () => Promise<GlobeDetails> };

export async function loadGlobeAssets(signal: AbortSignal) {
  const includeMaps = !saveData();
  const mobile = matchMedia('(max-width: 767px)').matches;
  const [assets, events, maps] = await Promise.allSettled([
    import('../globe-engine').then(async (engine) => {
      const [geography, aurora] = await Promise.all([
        engine.loadGeography(signal),
        engine.loadAurora(signal),
      ]);
      return { engine, geography, aurora };
    }),
    fetch('/projects/atlas-events.json', { signal }).then(async (response): Promise<Snapshot> => {
      if (!response.ok) throw Error('Snapshot unavailable');
      return response.json();
    }),
    includeMaps && !mobile ? loadDetails(signal) : undefined,
  ]);
  const layers: GlobeLayers = {
    initial: maps.status === 'fulfilled' ? maps.value : undefined,
    deferred: includeMaps && mobile ? () => loadDetails(signal) : undefined,
  };
  const release = () => layers.initial?.release();
  if (signal.aborted || assets.status === 'rejected' || events.status === 'rejected') {
    release();
    signal.throwIfAborted();
    throw Error('Globe data unavailable');
  }
  return { ...assets.value, snapshot: events.value, layers, release };
}
