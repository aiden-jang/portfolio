import { useThree } from '@react-three/fiber';
import { useCallback, useEffect, useRef } from 'react';
import type { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { CARS, F40_INDEX } from '../config';
import { f40PickerWarmup } from '../garageStudio/f40Warmup';
import { useMatchedSwap } from '../garageStudio/matchedSwap';
import { useGarageStudio } from '../garageStudio/state';
import { useAppStore } from '../store';
import { reportCarDownload } from './carDownload';
import { disposeModel } from './carHelpers';
import { loadCarModel } from './loadCarModel';
import { discardCarModel, prepareCarModel } from './prepareCarModel';
import { prepareCarShaders } from './prepareCarShaders';

type Preparation = {
  controller: AbortController;
  task: Promise<ReturnType<typeof prepareCarModel> | null>;
};

export function useGarageF40Warmup(loader: GLTFLoader) {
  const { gl, scene, camera } = useThree();
  const pending = useRef<Preparation | null>(null);

  useEffect(() => {
    function cancel() {
      const preparation = pending.current;
      if (!preparation) return;
      pending.current = null;
      preparation.controller.abort();
      void preparation.task.then((car) => {
        if (car) discardCarModel(car);
      });
    }

    function start() {
      const app = useAppStore.getState();
      const garage = useGarageStudio.getState();
      if (
        pending.current ||
        !garage.active ||
        app.carIndex === F40_INDEX ||
        app.isCarLoading ||
        app.carLoadError
      )
        return;

      const controller = new AbortController();
      const { signal } = controller;
      const task = loadCarModel(loader, `/models/${CARS[F40_INDEX].file}`, signal, (percent) => {
        if (!signal.aborted && pending.current?.controller !== controller)
          reportCarDownload(F40_INDEX, percent);
      })
        .then(async (gltf) => {
          if (signal.aborted) {
            disposeModel(gltf.scene);
            return null;
          }
          const car = prepareCarModel(gltf, F40_INDEX);
          car.headlights?.setRaised(useAppStore.getState().headlightsRaised, true);
          car.studio?.(true);
          try {
            await prepareCarShaders(gl, scene, camera, car.staging, app.refs.lamps, signal);
            signal.throwIfAborted();
            return car;
          } catch {
            discardCarModel(car);
            return null;
          }
        })
        .catch(() => null);
      pending.current = { controller, task };
    }

    f40PickerWarmup.addEventListener('open', start);
    f40PickerWarmup.addEventListener('cancel', cancel);
    const unsubscribe = useGarageStudio.subscribe((next, previous) => {
      if (!next.active && previous.active) cancel();
    });
    return () => {
      unsubscribe();
      f40PickerWarmup.removeEventListener('open', start);
      f40PickerWarmup.removeEventListener('cancel', cancel);
      cancel();
    };
  }, [loader, gl, scene, camera]);

  return useCallback((carIndex: number) => {
    if (
      carIndex !== F40_INDEX ||
      !useGarageStudio.getState().active ||
      useMatchedSwap.getState().swap?.incoming !== carIndex
    ) {
      return null;
    }
    const preparation = pending.current;
    pending.current = null;
    return preparation;
  }, []);
}
