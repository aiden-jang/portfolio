import { Group } from 'three';
import type { GLTF, GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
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
import { loadCarModel } from './loadCarModel';
import { prepareModelFinish } from './modelFinishes';
import { prepareModelHeadlights } from './popupHeadlights';
import { prepareAfterHoursSurfaces } from './studio/afterHoursSurfaces';
import { tuneStudioFerrari } from './studio/ferrariMaterials';

const maps = import.meta.glob<Record<string, string>>('./studio/occlusion/*.json', {
  import: 'default',
});

async function loadFinish(id: number) {
  if (!standaloneGarage) return;
  const load = maps['./studio/occlusion/' + id + '.json'];
  if (!load) return;
  const [materials, occlusion] = await Promise.all([
    import('./studio/garageMaterials').catch(() => undefined),
    load().catch(() => undefined),
  ]);
  return materials && { ...materials, occlusion };
}

// The active selection and the F40 warmup must prepare the same geometry.
export async function loadPreparedCar(
  loader: GLTFLoader,
  carIndex: number,
  file: string,
  signal: AbortSignal,
  progress: (percent: number) => void,
) {
  const [gltf, finish] = await Promise.all([
    loadCarModel(loader, `/models/${file}`, signal, progress),
    loadFinish(carIndex),
  ]);
  if (signal.aborted) {
    disposeModel(gltf.scene);
    return null;
  }
  return prepareCarModel(gltf, carIndex, finish);
}

export function prepareCarModel(
  gltf: GLTF,
  carIndex: number,
  finish?: Awaited<ReturnType<typeof loadFinish>>,
) {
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
  finish?.bindOcclusion(model, finish.occlusion);
  const headlights = prepareModelHeadlights(model, gltf.animations, spec, finish?.fitF40Lens);
  const staging = new Group();
  staging.add(model);
  const lamps =
    spec.roadLights === false
      ? []
      : buildLamps(staging, orientedSize, scale, !headlights || carIndex === F40_INDEX);
  finish?.applyGarageMaterials(model, carIndex);
  return { model, review, studio, surfaces, headlights, lamps, staging };
}

export function discardCarModel(car: ReturnType<typeof prepareCarModel>) {
  car.headlights?.dispose();
  disposeModel(car.staging);
}
