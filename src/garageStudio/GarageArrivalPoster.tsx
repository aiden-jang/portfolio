import { initialYaw } from './optics';
import { standaloneGarage } from '../garagePage/standalone';
import { DEFAULT_CAR_INDEX, CARS } from '../config';
import { useAppStore } from '../store';
import { useGarageStudy } from '../garageStudy/state';
import { useGarageStudio } from './state';
import { isGarageAfterHours } from './lighting';

export function GarageArrivalPoster({ car }: { car: number }) {
  const { themeName, activeBodyColor } = useAppStore();
  const studio = useGarageStudio();
  const { look, camera } = useGarageStudy();
  const orbit = studio.orbit;
  const defaultView =
    activeBodyColor === 'original' &&
    studio.chapter === 'walk' &&
    Math.abs(orbit.yaw - initialYaw(car)) < 0.02 &&
    Math.abs(orbit.pitch) < 0.02 &&
    Math.abs(orbit.zoom - 1) < 0.02;
  const light = isGarageAfterHours(themeName, studio, look) ? 'night' : 'studio';
  if (
    standaloneGarage &&
    camera === 'orbit' &&
    defaultView &&
    themeName === 'blue' &&
    light === 'night' &&
    [0, 1, 18, 20].includes(car)
  ) {
    const entry = '/showroom/garage-entry/blue-' + car;
    // WebKit can start the img request before React attaches the picture sources.
    const initial = window.matchMedia('(orientation: portrait)').matches ? '-tall' : '-wide';
    return (
      <picture className="garage-arrival-poster garage-blue-frame" aria-hidden="true">
        <source media="(orientation: portrait)" srcSet={entry + '-tall.webp'} />
        <source media="(orientation: landscape)" srcSet={entry + '-wide.webp'} />
        <img src={entry + initial + '.webp'} alt="" fetchPriority="high" />
      </picture>
    );
  }
  const path = '/showroom/garage-entry/' + light + '-';
  return defaultView && car === DEFAULT_CAR_INDEX ? (
    <picture className="garage-arrival-poster" aria-hidden="true">
      <source media="(max-width:767px) and (max-height:699px)" srcSet={path + 'short.webp'} />
      <source media="(max-width:767px), (orientation: portrait)" srcSet={path + 'phone.webp'} />
      <img src={path + 'desktop.webp'} alt="" fetchPriority="high" />
    </picture>
  ) : (
    <div className="garage-arrival-poster garage-arrival-thumbnail" aria-hidden="true">
      <img src={'/cars/' + CARS[car].file.replace(/\.glb$/, '.jpg')} alt="" />
    </div>
  );
}
