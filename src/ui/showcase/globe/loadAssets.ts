import type { Snapshot } from './data';
import { loadRecordedWeather } from './recordedWeatherAssets';

export async function loadGlobeAssets(signal: AbortSignal) {
  const [assets, events, recordedWeather, imagery] = await Promise.allSettled([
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
    loadRecordedWeather(signal),
    import('./satelliteSurface').then(({ loadSatellite }) => loadSatellite(signal)),
  ]);
  const weather = recordedWeather.status === 'fulfilled' ? recordedWeather.value : undefined;
  const satellite = imagery.status === 'fulfilled' ? imagery.value : undefined;
  const release = () => {
    weather?.radar.close();
    satellite?.terrain.dispose();
    satellite?.lights.dispose();
  };
  if (signal.aborted || assets.status === 'rejected' || events.status === 'rejected') {
    release();
    signal.throwIfAborted();
    throw Error('Globe data unavailable');
  }
  return { ...assets.value, snapshot: events.value, weather, satellite, release };
}
