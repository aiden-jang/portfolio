import { useThree } from '@react-three/fiber';
import { useCallback, useEffect, useRef } from 'react';
import type { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { usesDesktopPicker } from '../garageStudio/desktopPicker';
import { useMatchedSwap } from '../garageStudio/matchedSwap';
import { useGarageStudio } from '../garageStudio/state';
import { useAppStore } from '../store';
import { disposeModel } from './carHelpers';
import { loadCarModel } from './loadCarModel';
import { discardCarModel, prepareCarModel } from './prepareCarModel';
import { prepareCarShaders } from './prepareCarShaders';
import { useGarageF40Warmup } from './useGarageF40Warmup';

type PreparedCar = ReturnType<typeof prepareCarModel> & {
  cacheInGarage: boolean;
  warmedF40: boolean;
};

function isMatchedGarageSwap(carIndex: number) {
  return useGarageStudio.getState().active && useMatchedSwap.getState().swap?.incoming === carIndex;
}

export function useGarageCarPreparation(loader: GLTFLoader) {
  const { gl, scene, camera } = useThree();
  const takeWarmup = useGarageF40Warmup(loader);
  const currentSL = useRef<PreparedCar | null>(null);
  const parkedSL = useRef<PreparedCar | null>(null);

  useEffect(() => {
    const clear = () => {
      currentSL.current = null;
      if (parkedSL.current) discardCarModel(parkedSL.current);
      parkedSL.current = null;
    };
    const unsubscribe = useGarageStudio.subscribe((next, previous) => {
      if (previous.active && !next.active) clear();
    });
    return () => {
      unsubscribe();
      clear();
    };
  }, []);

  const prepare = useCallback(
    async (
      carIndex: number,
      file: string,
      signal: AbortSignal,
      progress: (value: number) => void,
    ) => {
      const prepareSL = file === 'mercedes-benz-w198-300-sl.glb' && isMatchedGarageSwap(carIndex);
      const cacheInGarage = prepareSL && usesDesktopPicker();
      if (cacheInGarage && parkedSL.current) {
        const cached = parkedSL.current;
        parkedSL.current = null;
        return cached;
      }

      const warmed = takeWarmup(carIndex);
      if (warmed) {
        const cancel = () => warmed.controller.abort();
        signal.addEventListener('abort', cancel, { once: true });
        const car = await warmed.task.finally(() => signal.removeEventListener('abort', cancel));
        if (car) return { ...car, cacheInGarage: false, warmedF40: true };
        if (signal.aborted) return null;
      }

      const gltf = await loadCarModel(loader, `/models/${file}`, signal, progress);
      if (signal.aborted) {
        disposeModel(gltf.scene);
        return null;
      }
      const car = prepareCarModel(gltf, carIndex);
      const garageCorvette =
        file === 'corvette-c8r-tf-sport.glb' && useGarageStudio.getState().active;
      if (prepareSL || garageCorvette) {
        const { lamps } = useAppStore.getState().refs;
        // An interrupted or failed preparation can use the original swap path.
        await prepareCarShaders(
          gl,
          scene,
          camera,
          car.staging,
          lamps,
          signal,
          garageCorvette,
        ).catch(() => {});
      }
      return { ...car, cacheInGarage, warmedF40: !!warmed };
    },
    [loader, gl, scene, camera, takeWarmup],
  );

  const retainOutgoing = useCallback((incoming: PreparedCar, carIndex: number) => {
    const outgoingSL = currentSL.current;
    const matched = isMatchedGarageSwap(carIndex) && usesDesktopPicker();
    currentSL.current = matched && incoming.cacheInGarage ? incoming : null;
    if (!matched || !outgoingSL || incoming.cacheInGarage) return false;

    if (parkedSL.current) discardCarModel(parkedSL.current);
    outgoingSL.staging.add(outgoingSL.model, ...outgoingSL.lamps.map(({ light }) => light));
    parkedSL.current = outgoingSL;
    return true;
  }, []);

  return { prepare, retainOutgoing };
}
