import { selectExhibit } from '../garageExhibits/select';
import { useGarageExhibit } from '../garageExhibits/state';
import { useGarageStudy } from '../garageStudy/state';
import { beginOrbitReturn } from '../garageStudio/orbitMotion';
import { activeOrbit, useGarageStudio } from '../garageStudio/state';
import {
  clearSignatureBookmark,
  restoreStudioSnapshot,
  useSignatureBookmark,
} from '../garageStudio/studioTour';
import { useAppStore } from '../store';
import { useCollection } from './collection';
import { standaloneGarage } from './standalone';

export function inGarageDetail() {
  const { chapter, photo, study } = useGarageStudio.getState();
  return (
    standaloneGarage &&
    !photo &&
    !study &&
    !useCollection.getState().panel &&
    (useSignatureBookmark.getState().snapshot !== null ||
      chapter !== 'walk' ||
      useGarageExhibit.getState().exhibit !== 'free')
  );
}

export function returnToCar() {
  if (!inGarageDetail()) return false;
  const { snapshot } = useSignatureBookmark.getState();
  if (snapshot) {
    // Leaving a camera angle should keep any finish and light changes made there.
    restoreStudioSnapshot({
      ...snapshot,
      scene: { ...snapshot.scene, activeBodyColor: useAppStore.getState().activeBodyColor },
      optics: { ...snapshot.optics, lamps: useGarageStudy.getState().lamps },
    });
    clearSignatureBookmark();
  } else {
    // A shared detail has no previous camera on this device.
    selectExhibit('free');
    requestAnimationFrame(() => {
      document
        .querySelector<HTMLButtonElement>('[data-private] .bay-name')
        ?.focus({ preventScroll: true });
    });
  }
  beginOrbitReturn(activeOrbit());
  return true;
}
