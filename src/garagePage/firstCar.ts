import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { CARS } from '../cars';
import { garageDownloadSignal } from './standalone';
import { reportCarDownload } from '../three/carDownload';
import { loadPreparedCar, discardCarModel } from '../three/prepareCarModel';

let opening:
  | {
      id: number;
      controller: AbortController;
      task: ReturnType<typeof loadPreparedCar>;
    }
  | undefined;

// Start the actual decode while the browser creates the Canvas. No second renderer.
export function startCar(id: number) {
  const controller = new AbortController();
  const signal = garageDownloadSignal(controller.signal);
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const task = loadPreparedCar(loader, id, CARS[id].file, signal, (p) => {
    if (!signal.aborted) reportCarDownload(id, p);
  });
  // The Canvas mounts asynchronously and can fail to mount on unsupported devices.
  void task.catch(() => {});
  opening = { id, controller, task };
  signal.addEventListener(
    'abort',
    () => {
      if (opening?.task !== task) return;
      opening = undefined;
      void task
        .then((car) => {
          if (car) discardCarModel(car);
        })
        .catch(() => {});
    },
    { once: true },
  );
}

export function takeFirstCar(id: number, signal: AbortSignal) {
  const pending = opening;
  if (!pending) return;
  if (pending.id !== id) {
    pending.controller.abort();
    return;
  }
  opening = undefined;
  const stop = () => pending.controller.abort();
  signal.addEventListener('abort', stop, { once: true });
  return pending.task.finally(() => signal.removeEventListener('abort', stop));
}
