import { startCar } from './firstCar';
import { studioSurfacesReady } from '../three/studio/textures';
import { bayLighting } from './room';
import { startReflections } from '../three/studio/bakedEnvironment';
import { waterfrontPose } from './views';
import { singleCarParams } from './collection';
import { champagne, pearlWhite } from '../paint';
import { createRoot } from 'react-dom/client';
import { F40_INDEX } from '../cars';
import { useAppStore } from '../store';
import { startFromLink, useGarageStudio } from '../garageStudio/state';
import { openLinkedExhibit } from '../garageExhibits/select';
import { acceptVisit, backToSignal } from './visit';
import { trackGarageDownloads, garageDownloadSignal } from './standalone';
import { GaragePage } from './GaragePage';

acceptVisit();
const start = new URL(location.href);
const params = singleCarParams(start);
if (start.href !== location.href) history.replaceState(history.state, '', start);
trackGarageDownloads(() => {
  const app = useAppStore.getState();
  if (app.isCarLoading) app.retryCar();
});
if (!params.has('car')) useAppStore.getState().setCarIndex(F40_INDEX);
if (params.get('car') === '19' && !params.has('paint')) {
  useAppStore.setState({ activeBodyColor: pearlWhite.hex });
}
if (!params.has('light')) useAppStore.getState().setThemeName('blue');
const id = Number(params.get('car'));
const entrance = history.state?.fromSignal && !params.has('yaw') ? waterfrontPose(id) : undefined;
if (entrance && id === 18 && !params.has('paint'))
  useAppStore.setState({ activeBodyColor: champagne.hex });
startFromLink(params);
if (entrance) {
  Object.assign(useGarageStudio.getState().orbit, entrance, { shownYaw: entrance.yaw });
}
openLinkedExhibit();
if (bayLighting()) {
  startCar(useAppStore.getState().carIndex);
  startReflections(garageDownloadSignal(AbortSignal.timeout(4500)));
  studioSurfacesReady(innerWidth < 768, 'night');
  void import('../three/Effects').catch(() => {});
}

// The independent page has no underlying portfolio to unmount the studio onto.
useGarageStudio.setState({
  close: () => {
    if (!useAppStore.getState().sceneUnavailable) backToSignal();
  },
});

createRoot(document.getElementById('root')!).render(<GaragePage />);
