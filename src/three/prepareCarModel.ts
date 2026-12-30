import { Group } from 'three';
import type { GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { standaloneGarage } from '../garagePage/standalone';
import { refineMiata } from './studio/miataDetails';
import { MIATA_MODEL } from '../cars';
import { CARS, F40_INDEX } from '../config';
import { tuneStudyMaterials } from '../garageStudy/materials';
import {
  autoFitToLength,
  buildLamps,
  disposeModel,
  hideBakedPlanes,
  prepareModelGlass,
} from './carHelpers';
import { prepareModelFinish } from './modelFinishes';
import { prepareModelHeadlights } from './popupHeadlights';
import { prepareAfterHoursSurfaces } from './studio/afterHoursSurfaces';
import { tuneStudioFerrari } from './studio/ferrariMaterials';

export function prepareCarModel(gltf: GLTF, carIndex: number) {
  const spec = CARS[carIndex];
  const model = gltf.scene;
  const { scale, orientedSize } = autoFitToLength(model, spec.orientationYaw);
  if (!spec.preserveFlatMeshes) hideBakedPlanes(model);
  prepareModelGlass(model);
  prepareModelFinish(model, spec.file);
  const review = tuneStudyMaterials(model, spec.file);
  const studio = carIndex === F40_INDEX ? tuneStudioFerrari(model) : null;
  const surfaces = prepareAfterHoursSurfaces(model, spec.file);
  if (standaloneGarage && spec.file === MIATA_MODEL) refineMiata(model);
  const headlights = prepareModelHeadlights(model, gltf.animations, spec);
  const staging = new Group();
  staging.add(model);
  const lamps =
    spec.roadLights === false
      ? []
      : buildLamps(staging, orientedSize, scale, !headlights || carIndex === F40_INDEX);
  return { model, review, studio, surfaces, headlights, lamps, staging };
}

export function discardCarModel(car: ReturnType<typeof prepareCarModel>) {
  car.headlights?.dispose();
  disposeModel(car.staging);
}
