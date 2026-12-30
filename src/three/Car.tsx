import { bayLighting } from '../garagePage/room';
import { inShowroom } from './studio/afterHoursLamps';
import { exhibitWheel } from '../garageExhibits/geometry';
import { useGarageExhibit } from '../garageExhibits/state';
import { prepareBrakePivot } from '../garageExhibits/parts';
import { prepareRaceWear } from '../garageExhibits/wear';
import { scissorDoors, useGarageStudy } from '../garageStudy/state';
import { tuneStudyMaterials } from '../garageStudy/materials';
import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { garageDownloadSignal, standaloneGarage } from '../garagePage/standalone';
import { CARS, F40_INDEX, THEMES } from '../config';
import { prefersReducedMotion } from '../hooks/reducedMotion';
import { smoothTowards } from '../math';
import { useCarDetails } from './useCarDetails';
import { prepareModelHeadlights } from './popupHeadlights';
import { scheduleCompanionPrefetch } from './modelPrefetch';
import { useShowroomModel } from './useShowroomModel';
import { reportCarDownload } from './carDownload';
import { discardCarModel } from './prepareCarModel';
import { useGarageCarPreparation } from './useGarageCarPreparation';
import { smoothColorHex } from './colorMath';
import { useAppStore } from '../store';
import { useGarageStudio } from '../garageStudio/state';
import { useLineup } from '../lineup/state';
import { useRenderFinish } from './useRenderFinish';
import { detectBodyMaterial, disposeModel, makeRadialGlowTexture } from './carHelpers';

import { isOpeningStudio } from '../lighting';
import { usesVehicleLampPreset } from '../garageStudio/lighting';
import { updateVehicleLights } from './studio/afterHoursLamps';
import { prepareAfterHoursSurfaces } from './studio/afterHoursSurfaces';
import { motionState } from './studioEntrance';
import { getStudioProjection } from './studio/projection';
import { tuneStudioFerrari } from './studio/ferrariMaterials';

const TRANSITION_RATE = 2.5;
const EXPOSURE_RATE = 2.5;

export function Car() {
  const { scene, invalidate } = useThree();
  const { carIndex, modelFile } = useShowroomModel();
  const retryVersion = useAppStore((s) => s.carRetryVersion);
  const armIntro = useAppStore((s) => s.armIntro);

  const headlightsRaised = useAppStore((s) => s.headlightsRaised);
  const headlights = useRef<ReturnType<typeof prepareModelHeadlights>>(null);

  useEffect(() => {
    headlights.current?.setRaised(headlightsRaised, prefersReducedMotion());
    invalidate();
  }, [headlightsRaised, invalidate]);

  const { attach: attachDetails, release: releaseDetails, update: updateDetails } = useCarDetails();
  const group = useMemo(() => new THREE.Group(), []);
  const studioFinish = useRef<ReturnType<typeof tuneStudioFerrari> | null>(null);
  const afterHoursSurfaces = useRef<ReturnType<typeof prepareAfterHoursSurfaces>>(null);
  const reviewFinish = useRef<ReturnType<typeof tuneStudyMaterials>>();
  const brake = useRef<ReturnType<typeof prepareBrakePivot>>();
  const wear = useRef<ReturnType<typeof prepareRaceWear>>();
  const wearAmount = useRef(0);
  const displayedIndex = useRef(carIndex);
  const modelRef = useRef<THREE.Object3D | null>(null);
  const loader = useMemo(() => {
    const l = new GLTFLoader();
    // Every GLB is meshopt-compressed, so the decoder has to be attached before any load.
    l.setMeshoptDecoder(MeshoptDecoder);
    return l;
  }, []);

  const { prepare, retainOutgoing } = useGarageCarPreparation(loader);

  const underglowMat = useMemo(() => {
    return new THREE.MeshBasicMaterial({
      map: makeRadialGlowTexture(invalidate),
      color: 0xffffff,
      transparent: true,
      opacity: 0.14,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
  }, [invalidate]);
  const underglow = useMemo(() => {
    const g = new THREE.CircleGeometry(1, 96);
    g.scale(2.3, 3.1, 1);
    g.rotateX(-Math.PI / 2);
    const m = new THREE.Mesh(g, underglowMat);
    m.position.y = 0.015;
    return m;
  }, [underglowMat]);
  useRenderFinish(group, underglow);
  useEffect(() => {
    group.add(underglow);
    return () => {
      group.remove(underglow);
    };
  }, [group, underglow]);

  const currentUnderglow = useRef(THEMES.dusk.underglow);

  useEffect(() => {
    const spec = CARS[carIndex];
    if (!spec) return;
    const refs = useAppStore.getState().refs;
    const setHasBodyMaterial = useAppStore.getState().setHasBodyMaterial;
    const setCarLoading = useAppStore.getState().setCarLoading;
    setHasBodyMaterial(false);
    useAppStore.setState({ hasPopupHeadlights: false });
    const requestedWing = useAppStore.getState().drsOpen;
    setCarLoading(true);
    if (spec.drs && requestedWing) useAppStore.setState({ drsOpen: true });
    useAppStore.getState().setCarLoadError(null);
    const controller = new AbortController();
    const signal = garageDownloadSignal(controller.signal);
    if (signal.aborted) return;
    let prefetchTimer = 0;
    let readyFrame = 0;

    reportCarDownload(carIndex, null);
    void prepare(carIndex, modelFile, signal, (percent) => {
      if (!signal.aborted) reportCarDownload(carIndex, percent);
    }).then(
      (car) => {
        if (!car) return;
        if (signal.aborted) {
          discardCarModel(car);
          return;
        }
        const { model, lamps } = car;
        releaseDetails();
        if (!retainOutgoing(car, carIndex)) {
          headlights.current?.dispose();
          if (modelRef.current) {
            group.remove(modelRef.current);
            disposeModel(modelRef.current);
          }
          for (const lamp of refs.lamps) group.remove(lamp.light);
        }

        reviewFinish.current = car.review;
        exhibitWheel.point = null;
        brake.current = carIndex === 20 ? prepareBrakePivot(model) : undefined;
        wear.current = carIndex === 20 ? prepareRaceWear(model) : undefined;
        wearAmount.current = 0;
        studioFinish.current = car.studio;
        studioFinish.current?.(car.warmedF40 || isOpeningStudio(useAppStore.getState()));
        afterHoursSurfaces.current = car.surfaces;
        headlights.current = car.headlights;
        headlights.current?.setRaised(useAppStore.getState().headlightsRaised, true);
        useAppStore.setState({ hasPopupHeadlights: !!headlights.current });
        group.add(model, ...lamps.map(({ light }) => light));
        modelRef.current = model;
        refs.carModel = model;
        displayedIndex.current = carIndex;
        refs.lamps = lamps;
        attachDetails(model, spec);
        const app = useAppStore.getState();
        refs.bodyMaterial =
          app.carIndex === carIndex ? detectBodyMaterial(model, spec.paintMaterial) : null;
        refs.bodyOriginalColor = refs.bodyMaterial?.color?.clone() ?? null;
        setHasBodyMaterial(!!refs.bodyMaterial);
        // Has to run after material discovery, or a shared link's paint reverts on the swap.
        if (refs.bodyMaterial) app.applyBodyColor(app.activeBodyColor);
        // The decoded model is not ready to see until the renderer has painted it.
        invalidate();
        readyFrame = requestAnimationFrame(() => {
          readyFrame = requestAnimationFrame(() => {
            if (!signal.aborted) setCarLoading(false, carIndex);
          });
        });

        if (!refs.introArmed) armIntro();

        if (!standaloneGarage && useGarageStudio.getState().active)
          prefetchTimer = scheduleCompanionPrefetch(spec.file, signal);
      },
      (err) => {
        if (signal.aborted) return;
        setCarLoading(false);
        setHasBodyMaterial(!!refs.bodyMaterial);
        useAppStore
          .getState()
          .setCarLoadError(`Couldn’t load ${spec.name}. You can keep browsing or try again.`);
        console.error(`Failed to load /models/${modelFile}`, err);
      },
    );

    return () => {
      controller.abort();
      window.clearTimeout(prefetchTimer);
      cancelAnimationFrame(readyFrame);
      setCarLoading(false);
    };
  }, [
    carIndex,
    modelFile,
    retryVersion,
    group,
    armIntro,
    invalidate,
    attachDetails,
    releaseDetails,
    prepare,
    retainOutgoing,
  ]);

  useEffect(() => {
    scene.add(group);
    return () => {
      scene.remove(group);
      releaseDetails();
      headlights.current?.dispose();
      if (modelRef.current) disposeModel(modelRef.current);
      useAppStore.getState().refs.carModel = null;
      underglow.geometry.dispose();
      underglowMat.map?.dispose();
      underglowMat.dispose();
    };
  }, [scene, group, underglow, underglowMat, releaseDetails]);

  // Sample the hinges after the lamp preset (-1) and before floor and accent lighting (0).
  useFrame((state, dt) => {
    const app = useAppStore.getState();
    const review = useGarageStudio.getState();
    const lineup = useLineup.getState().active;
    inShowroom.value = Number(
      !!bayLighting() ||
        (isOpeningStudio(app) && !review.active && !lineup && app.themeName === 'night'),
    );
    const closing = app.isContactVisible;
    group.visible = !lineup && (!closing || review.active || displayedIndex.current === F40_INDEX);
    const exhibit = useGarageExhibit.getState();
    const onStage = review.active && review.chapter === 'walk' && displayedIndex.current === 20;
    const reduced = prefersReducedMotion();
    brake.current?.(
      onStage && exhibit.exhibit === 'brakes' ? Number(exhibit.after) : 0,
      dt,
      reduced,
    );
    const worn = Number(onStage && exhibit.exhibit === 'wear' && exhibit.after);
    wearAmount.current = reduced
      ? worn
      : THREE.MathUtils.lerp(wearAmount.current, worn, Math.min(dt * 8, 1));
    wear.current?.(wearAmount.current);
    const finished = !review.study || review.study === 'finished';
    const refinements = review.active && finished && useGarageStudy.getState().refined;
    reviewFinish.current?.(refinements);
    const studio = review.active || isOpeningStudio(app);
    const lampPreset = usesVehicleLampPreset(app, review, exhibit.exhibit);
    const { afterHoursBlend, vehicleLampLevel } = app.refs;
    const lampLevel =
      afterHoursSurfaces.current?.(
        vehicleLampLevel ?? afterHoursBlend,
        lampPreset,
        afterHoursBlend,
      ) ?? 0;
    studioFinish.current?.(
      studio,
      studio ? getStudioProjection(state.size.width < 768) : undefined,
      refinements,
      closing && !review.active && group.visible,
      studio && !review.active && group.visible && !reduced ? motionState.openingOrbitProgress : 0,
    );
    headlights.current?.setActive?.(
      studio && group.visible && (!review.active || (finished && review.chapter !== 'lineup')),
    );
    headlights.current?.setRaised(app.headlightsRaised, reduced);
    headlights.current?.setDoors?.(useGarageStudy.getState().doorsOpen, reduced);
    headlights.current?.update(dt, lampLevel, lampPreset);
    const { refs } = app;
    refs.popupHeadlightBeam = headlights.current?.beam;
    scissorDoors.follow(headlights.current?.doorLift);
    const target = THEMES.studio;
    const k = Math.min(1, dt * TRANSITION_RATE);
    currentUnderglow.current = smoothColorHex(currentUnderglow.current, target.underglow, k);
    underglowMat.color.setHex(currentUnderglow.current);

    const targetExposure = CARS[displayedIndex.current]?.exposure ?? 1;
    refs.exposureCurrent = smoothTowards(
      refs.exposureCurrent,
      targetExposure,
      Math.min(1, dt * EXPOSURE_RATE),
    );

    // Purely decorative motion, so reduced motion pins both to a steady state.
    const time = state.clock.elapsedTime;
    const breath = reduced ? 0.5 : 0.5 + Math.sin(time * 0.7) * 0.5;
    refs.lightPulseT = Math.max(0, refs.lightPulseT - dt * 2);
    const pulse = reduced ? 0 : refs.lightPulseT;
    underglowMat.opacity = studio ? 0.012 : 0.1 + breath * 0.04;

    updateVehicleLights(refs.lamps, studio, lampPreset, lampLevel, pulse);
    updateDetails(dt);
  }, -0.5);

  return null;
}
