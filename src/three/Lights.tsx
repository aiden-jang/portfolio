import { computeSunPosition } from './studio/sunPosition';
import { applyStudioAccent, updateDetailAccent } from './studio/detailAccent';
import { inStudioDusk, useGarageExhibit } from '../garageExhibits/state';
import { useGarageStudy } from '../garageStudy/state';
import { motionState } from './studioEntrance';
import { useFrame, useThree } from '@react-three/fiber';
import { standaloneGarage } from '../garagePage/standalone';
import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { CARS, THEMES } from '../config';
import { smoothTowards } from '../math';
import { smoothColorHex } from './colorMath';
import { useAppStore } from '../store';
import { inBlackout, useGarageStudio } from '../garageStudio/state';
import { useLineup } from '../lineup/state';
import { F40_PAINT, openingStudioWeight } from './openingStudio';
import { isOpeningStudio } from '../lighting';
import { isAfterHoursScene, usesVehicleLampPreset } from '../garageStudio/lighting';
import {
  applyAfterHoursLighting,
  fadeVehicleLamps,
  sampleAfterHours,
  lightRoom,
} from './studio/afterHoursLighting';
import { afterHoursShadowWeight } from './studio/afterHoursTuning';
import { updateMiataPaintReflection } from './studio/miataPaintReflection';
import { useStudioEnvironment } from './studio/useStudioEnvironment';
import { exposeGarage } from './studio/garageLighting';

const TRANSITION_RATE = 2.5;

// Never fully dark, or the car loses all specular shape once the sun is down.
const NIGHT_KEY_FLOOR = 0.2;

export function Lights() {
  const { gl, scene } = useThree();
  const { getEnvironment, canFade, waitingForMap } = useStudioEnvironment(gl);
  const afterHoursProgress = useRef<number | null>(null);
  const baseEnvironmentIntensity = useRef(0.22);
  const duskMix = useRef(0);
  const dim = useRef(0);
  const defaultMap = useRef<THREE.Texture | null>(null);
  useEffect(() => {
    if (standaloneGarage) return;
    const room = new RoomEnvironment();
    const generator = new THREE.PMREMGenerator(gl);
    const environment = generator.fromScene(room, 0.04);
    defaultMap.current = environment.texture;

    const previous = scene.environment;
    const previousIntensity = scene.environmentIntensity;
    scene.environment = environment.texture;
    scene.environmentIntensity = 0.22;
    room.dispose();
    generator.dispose();
    return () => {
      scene.environment = previous;
      scene.environmentIntensity = previousIntensity;
      environment.dispose();
    };
  }, [gl, scene]);
  const ambient = useRef<THREE.AmbientLight>(null!);
  const hemi = useRef<THREE.HemisphereLight>(null!);
  const key = useRef<THREE.DirectionalLight>(null!);
  const fill = useRef<THREE.DirectionalLight>(null!);
  const rim = useRef<THREE.DirectionalLight>(null!);
  const rearFill = useRef<THREE.DirectionalLight>(null!);
  const cabin = useRef<THREE.PointLight>(null!);
  const detailAccent = useRef<THREE.PointLight>(null!);
  const studioWeight = useRef(openingStudioWeight());

  // Mutated in place each frame, so it deliberately holds no React state.
  const current = useRef<typeof THEMES.dusk>(JSON.parse(JSON.stringify(THEMES.dusk)));

  useFrame((_state, dt) => {
    const state = useAppStore.getState();
    const lineup = useLineup.getState().active;
    const preview = useGarageStudio.getState();
    const dark = inBlackout();
    const exhibit = useGarageExhibit.getState();
    const dusk = inStudioDusk(preview);
    duskMix.current += (Number(dusk) - duskMix.current) * Math.min(dt * 11, 1);
    const cabinTarget =
      preview.active &&
      preview.chapter === 'walk' &&
      state.carIndex === 10 &&
      exhibit.exhibit === 'cockpit' &&
      exhibit.after
        ? 2.3
        : 0;
    cabin.current.intensity = smoothTowards(
      cabin.current.intensity,
      cabinTarget,
      Math.min(1, dt * 8),
    );
    cabin.current.visible = cabin.current.intensity > 0.002;
    const studio = lineup || preview.active || isOpeningStudio(state);
    const afterHoursAvailable = studio && !lineup && !dark && !dusk;
    const targetLevel = Number(
      afterHoursAvailable && canFade() && isAfterHoursScene(state, preview),
    );
    const low = sampleAfterHours(afterHoursProgress, targetLevel, afterHoursAvailable, dt);
    state.refs.afterHoursBlend = low;
    const { lamps, refined } = useGarageStudy.getState();
    state.refs.vehicleLampLevel =
      lamps !== null && usesVehicleLampPreset(state, preview, exhibit.exhibit)
        ? fadeVehicleLamps(state.refs.vehicleLampLevel, lamps, dt)
        : low;
    dim.current = THREE.MathUtils.lerp(dim.current, Number(dark), Math.min(1, dt * 12));
    const amount = dim.current;
    const optics =
      preview.active && !dark && refined && (!preview.study || preview.study === 'finished');
    const preset = dusk ? 'dusk' : dark ? 'blackout' : optics ? 'optics' : 'studio';
    if (standaloneGarage && low > 0 && waitingForMap()) return;
    scene.environment = studio ? getEnvironment(preset, low) : defaultMap.current;
    const lighting = studio ? 'studio' : 'dusk';
    const target = THEMES[lighting];
    const progress = lineup || preview.active ? 1 : motionState.progress;
    const sculpted = ['mercedes-benz-w198-300-sl.glb', 'red-bull-rb16b.glb'].includes(
      CARS[state.carIndex].file,
    );
    const duskSeparation = sculpted && lighting === 'dusk';
    const weight = (studioWeight.current = smoothTowards(
      studioWeight.current,
      lineup || preview.active ? 1 : openingStudioWeight(),
      Math.min(1, dt * 5),
    ));
    const paint = state.refs.bodyMaterial;
    if (
      state.carIndex === 0 &&
      paint instanceof THREE.MeshPhysicalMaterial &&
      paint.name === 'Metallic'
    ) {
      paint.roughness = studio ? 0.222 : F40_PAINT.roughness + 0.105 * weight;
      paint.clearcoatRoughness = studio ? 0.105 : F40_PAINT.coatRoughness + 0.095 * weight;
      paint.clearcoat = studio ? 0.91 : F40_PAINT.coat - 0.12 * weight;
    }
    baseEnvironmentIntensity.current = smoothTowards(
      baseEnvironmentIntensity.current,
      studio ? 0.48 : sculpted ? 0.29 : 0.22 - 0.048 * weight,
      Math.min(1, dt * TRANSITION_RATE),
    );
    scene.environmentIntensity = baseEnvironmentIntensity.current - 0.095 * low;
    updateMiataPaintReflection(
      !lineup && !dark && !dusk && (preview.active || isOpeningStudio(state))
        ? () => getEnvironment('miata', low)
        : null,
      THREE.MathUtils.lerp(0.55, scene.environmentIntensity, low),
    );
    const k = Math.min(1, dt * TRANSITION_RATE);
    const c = current.current;

    c.ambient.color = smoothColorHex(c.ambient.color, target.ambient.color, k);
    c.ambient.intensity = smoothTowards(c.ambient.intensity, target.ambient.intensity, k);
    ambient.current.color.setHex(c.ambient.color);
    ambient.current.intensity = c.ambient.intensity * (1 - 0.56 * amount);

    c.hemi.sky = smoothColorHex(c.hemi.sky, target.hemi.sky, k);
    c.hemi.ground = smoothColorHex(c.hemi.ground, target.hemi.ground, k);
    c.hemi.intensity = smoothTowards(c.hemi.intensity, target.hemi.intensity, k);
    hemi.current.color.setHex(c.hemi.sky);
    hemi.current.groundColor.setHex(c.hemi.ground);
    hemi.current.intensity = c.hemi.intensity * (1 - 0.48 * amount);

    c.key.color = smoothColorHex(c.key.color, target.key.color, k);
    c.key.intensity = smoothTowards(c.key.intensity, target.key.intensity, k);
    key.current.color.setHex(c.key.color);

    const sun = computeSunPosition(new Date());
    if (studio) key.current.position.set(4.7, 2.9, 0.8);
    else key.current.position.set(sun.x, Math.max(sun.y, 0.5), sun.z);
    const sunFactor = NIGHT_KEY_FLOOR + (1 - NIGHT_KEY_FLOOR) * sun.daylight;
    key.current.intensity =
      (studio ? 0.13 : c.key.intensity) *
      (studio ? 1 : sunFactor) *
      (1 - 0.25 * weight) *
      (0.45 + 0.55 * (1 - Math.pow(1 - progress, 3)));

    c.fill.color = smoothColorHex(c.fill.color, target.fill.color, k);
    c.fill.intensity = smoothTowards(
      c.fill.intensity,
      duskSeparation ? 0.92 : target.fill.intensity,
      k,
    );
    fill.current.color.setHex(c.fill.color);
    fill.current.intensity = c.fill.intensity * (1 - 0.13 * weight) * (0.7 + 0.3 * progress);

    c.rim.color = smoothColorHex(c.rim.color, target.rim.color, k);
    c.rim.intensity = smoothTowards(
      c.rim.intensity,
      studio ? 0.81 : duskSeparation ? 1.08 : target.rim.intensity,
      k,
    );
    rim.current.color.setHex(c.rim.color);
    if (studio) rim.current.position.set(-4.25, 3.5, 6.8);
    else rim.current.position.set(-3, 4.5, -6);
    rim.current.intensity = c.rim.intensity * (1 - 0.08 * weight) * (0.7 + 0.3 * progress);
    applyStudioAccent(
      preview.active && !lineup && state.carIndex === 14 && !dark && !dusk,
      duskMix.current,
      key.current,
      fill.current,
      rim.current,
      ambient.current,
      hemi.current,
    );
    const spec = CARS[state.carIndex];
    const darkPaint = state.activeBodyColor === '#3f464e' || /(?:gtr|gt-r|e30)/.test(spec.file);
    const brightLivery = /(?:corvette|gt3-rs|296-gt3)/.test(spec.file);
    if (
      studio &&
      preview.active &&
      preview.chapter === 'walk' &&
      /(?:911-turbo|e30-m3|a80-supra)/.test(spec.file)
    ) {
      fill.current.intensity += 0.12;
      rim.current.position.set(-4.6, 2.35, 5.6);
      rim.current.intensity += 0.19;
    }
    const lights = [ambient.current, hemi.current, key.current, fill.current, rim.current] as const;
    applyAfterHoursLighting(lights, low, darkPaint);
    const opening = isOpeningStudio(state) && !preview.active && !lineup;
    lightRoom(scene, lights, opening ? state.themeName : null, darkPaint);
    const shadow = afterHoursShadowWeight(spec.file, state.activeBodyColor);
    ambient.current.intensity *= 1 + (0.08 + shadow * 0.28) * low;
    hemi.current.intensity *= 1 + shadow * 0.3 * low;
    fill.current.intensity += (0.025 + shadow * 0.135) * low;
    // Changing the visible light count would compile new car shaders during the fade.
    rearFill.current.intensity = (0.04 + shadow * 0.29) * low;
    fill.current.intensity *= 1 - (darkPaint ? 0.53 : 0.78) * amount;
    key.current.intensity *= 1 - 0.65 * amount;
    rim.current.intensity *= 1 - (brightLivery ? 0.69 : 0.52) * amount;
    if (
      preview.active &&
      preview.chapter === 'detail' &&
      preview.proposed &&
      state.carIndex !== 10
    ) {
      rim.current.position.set(-2.1, 2.0, -5.65);
      rim.current.intensity *= 0.86;
    }
    exposeGarage(scene, lights, rearFill.current, state.themeName);
  }, -1);
  useFrame((_state, dt) => updateDetailAccent(detailAccent.current, dt));

  const init = current.current;
  return (
    <>
      <directionalLight ref={rearFill} position={[3.3, 1.65, -5.8]} color="#cbdfff" intensity={0} />
      <pointLight
        ref={cabin}
        visible={false}
        color="#ffe3c4"
        intensity={0}
        distance={3.05}
        decay={2}
        position={[0.25, 1.72, -0.12]}
      />
      <pointLight
        ref={detailAccent}
        visible={false}
        color="#fff0de"
        intensity={0}
        distance={2.8}
        decay={2}
      />
      <ambientLight ref={ambient} color={init.ambient.color} intensity={init.ambient.intensity} />
      <hemisphereLight
        ref={hemi}
        color={init.hemi.sky}
        groundColor={init.hemi.ground}
        intensity={init.hemi.intensity}
      />
      <directionalLight
        ref={key}
        position={[4.5, 7, 5]}
        color={init.key.color}
        intensity={init.key.intensity}
      />
      <directionalLight
        ref={fill}
        position={[-5, 4, -2]}
        color={init.fill.color}
        intensity={init.fill.intensity}
      />
      <directionalLight
        ref={rim}
        position={[-3, 4.5, -6]}
        color={init.rim.color}
        intensity={init.rim.intensity}
      />
    </>
  );
}
