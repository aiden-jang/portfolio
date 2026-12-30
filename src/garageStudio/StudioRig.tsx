import { collectionLift, updateBrowse } from '../garagePage/collection';
import { standaloneGarage } from '../garagePage/standalone';
import { localBounds, detailBounds, fitDistance, frameCountach } from './cameraBounds';
import { frameMechanical } from '../garageExhibits/mechanicalFraming';
import { advanceOrbit, returnStep } from './orbitMotion';
import { exhibitRadius, frameExhibit, positionWheelMarker } from '../garageExhibits/framing';
import { pairFrame } from '../garageExhibits/geometry';
import { useGarageExhibit } from '../garageExhibits/state';
import { frameGlide } from '../garageStudy/glide';
import { scissorDoors, useGarageStudy } from '../garageStudy/state';
import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import { Box3, MathUtils, PerspectiveCamera, Vector3 } from 'three';
import { useAppStore } from '../store';
import { prefersReducedMotion } from '../hooks/reducedMotion';
import { KEYFRAMES } from '../config';
import { activeOrbit, photoRatio, useGarageStudio } from './state';

const sharedPose = standaloneGarage && new URLSearchParams(location.search).has('yaw');
const pairBounds = new Box3(new Vector3(-2.75, 0, -4.18), new Vector3(2.53, 1.14, 3.57));
const matchedBounds = new Box3(new Vector3(-1.19, 0, -2.3), new Vector3(1.19, 1.42, 2.3));
const center = new Vector3();
const deckBounds = new Box3(new Vector3(-0.63, 0.66, -1.78), new Vector3(0.63, 1.13, -0.34));

export function StudioRig() {
  const offset = useRef(new Vector3());
  const arrival = useRef(0);
  const browse = useRef(0);
  const frame = useRef({
    ready: false,
    yaw: 0,
    lift: 0,
    radius: 10,
    fov: 36,
    target: new Vector3(),
  });
  useFrame(({ camera, size, invalidate }, dt) => {
    if (!(camera instanceof PerspectiveCamera)) return;
    const state = useGarageStudio.getState();
    const { chapter, proposed, photo } = state;
    const mobile = size.width < 768;
    const aspect = size.width / Math.max(1, size.height);
    const app = useAppStore.getState();
    const model = app.refs.carModel;
    const id = app.carIndex;
    const pair = chapter === 'lineup';
    const { camera: view } = useGarageStudy.getState();
    const readableMotion = prefersReducedMotion();
    const deck = chapter === 'walk' && id === 0 && view === 'deck';
    const profile = chapter === 'walk' && view === 'profile';
    const orbit = activeOrbit(state);
    const direct = view !== 'glide' && advanceOrbit(orbit, dt);
    const { yaw, pitch, zoom } = orbit;
    const detail = chapter === 'detail';
    const f1 = id === 15 || id === 16;
    const detailPart = detail && proposed;
    const { exhibit, after, louvers } = useGarageExhibit.getState();
    const bounds = pair
      ? exhibit === 'porsche' && after && !pairFrame.bounds.isEmpty()
        ? pairFrame.bounds
        : pairBounds
      : chapter === 'walk' && exhibit === 'free' && !deck
        ? matchedBounds
        : localBounds(model);
    const focusBounds = deck ? deckBounds : detailPart ? detailBounds(model, id, bounds) : bounds;
    const at = focusBounds.getCenter(center);
    const racePortrait =
      f1 &&
      mobile &&
      aspect < 0.65 &&
      chapter === 'walk' &&
      proposed &&
      exhibit === 'free' &&
      !photo &&
      !profile;
    const framed =
      standaloneGarage &&
      view !== 'wheel' &&
      chapter === 'walk' &&
      exhibit === 'free' &&
      !deck &&
      !state.study &&
      !photo &&
      !racePortrait &&
      !f1;
    const portrait = aspect < 1;
    const move = (browse.current = standaloneGarage
      ? updateBrowse(browse.current, dt, readableMotion, invalidate)
      : 0);
    const groundLift = f1 ? (mobile ? 0.78 : 0.7) : mobile ? 0.69 : 0.62;
    const current = frame.current;
    const bumperGlide = chapter === 'walk' && id === 1;
    if ((bumperGlide || (pair && !proposed)) && view === 'glide') {
      frameGlide(camera, current.target, size, dt, readableMotion, bumperGlide);
      const delta = offset.current.copy(camera.position).sub(current.target);
      current.yaw = Math.atan2(delta.x, delta.z);
      current.lift = delta.y;
      current.radius = delta.length();
      current.fov = camera.fov;
      current.ready = true;
      return;
    }
    const short = MathUtils.clamp((520 - size.height) / 190, 0, 1);
    const narrow = MathUtils.clamp((390 - size.width) / 70, 0, 1);
    const verticalBias = detailPart
      ? f1
        ? 0.16
        : 0.085
      : chapter === 'walk' && proposed
        ? racePortrait
          ? 0.17
          : 0.012
        : 0.19;
    const elevation = deck
      ? MathUtils.clamp(0.43 + pitch, 0.26, 0.65)
      : profile
        ? MathUtils.clamp(0.073 + pitch, 0.018, 0.35)
        : pair
          ? proposed
            ? 1.49
            : mobile
              ? 0.39
              : 0.24
          : MathUtils.clamp(verticalBias + pitch, 0.005, 0.6);
    const fov = deck
      ? mobile
        ? 43
        : 36
      : profile
        ? mobile
          ? 31
          : 24
        : pair
          ? proposed
            ? mobile
              ? 69
              : 52
            : mobile
              ? 49
              : 34
          : detailPart
            ? mobile
              ? 37
              : 32
            : chapter === 'walk' && proposed
              ? mobile
                ? 43
                : 34
              : mobile
                ? 34
                : 32;
    if (!pair && !detailPart && !deck)
      at.setX(0)
        .setZ(0)
        .setY(chapter === 'walk' && proposed ? groundLift / 2 + 0.08 : KEYFRAMES[0].targetY);
    if (pair) at.set(0, 0.28, -0.22);
    if (deck) at.set(0, 0.88, -1.03);
    if (deck && louvers) at.set(0, 0.94, -1.18);
    if (profile) at.y = 0.52;
    const feature = frameExhibit(chapter, id, proposed, mobile, narrow, yaw, pitch, at, bounds);
    if (short > 0) at.y -= short * 0.26;
    const crop = photo ? photoRatio(photo) : aspect;
    const base = deck
      ? mobile
        ? 4.45
        : 3.48
      : profile
        ? mobile
          ? 12.8
          : 10.5
        : pair
          ? proposed
            ? 7.5
            : 10.6
          : detailPart
            ? f1
              ? mobile
                ? 3.34
                : 3.05
              : mobile
                ? 3.85
                : 3.55
            : chapter === 'walk' && proposed
              ? mobile
                ? exhibit === 'free' && !photo
                  ? 6.83
                  : 7.75
                : 6.55
              : mobile
                ? 8.92
                : 8.05;
    const signatureWheel = chapter === 'walk' && exhibit === 'free' && id === 3 && view === 'wheel';
    if (signatureWheel) at.set(0.86, 0.36, 1.16);
    const mechanical = signatureWheel
      ? {
          radius: (mobile ? 2.18 : 2.26) * zoom,
          angle: MathUtils.clamp(0.12 + pitch, 0.03, 0.32),
          fov: mobile ? 53 : 41,
        }
      : frameMechanical(chapter, yaw, pitch, aspect, mobile, short, at);
    const yawOffset = pair && proposed && !mechanical ? (mobile ? 0.47 : 1.03) : 0;
    const aim = feature?.yaw ?? yaw + yawOffset;
    const lens = mechanical?.fov ?? feature?.fov ?? fov;
    const angle = mechanical?.angle ?? feature?.elevation ?? elevation;
    const overhead = pair && proposed && !mechanical;
    if (overhead && !photo && !mobile) {
      const dockClearance = 0.42 * (1 - short);
      at.x += Math.sin(aim) * dockClearance;
      at.z += Math.cos(aim) * dockClearance;
    }
    const fit = fitDistance(
      feature?.bounds ?? focusBounds,
      at,
      aim,
      angle,
      lens,
      aspect,
      crop,
      overhead ? 0.82 : 0.91,
    );
    const clearance =
      overhead && !photo ? 1 + narrow * 0.16 + short * 0.41 + (mobile ? 0 : 0.28 * (1 - short)) : 1;
    const fittedBase = (feature?.base ?? base) * (1 + short * 0.18);
    let radius =
      (mechanical ? (photo ? Math.max(mechanical.radius, fit) : mechanical.radius) : undefined) ??
      exhibitRadius(feature?.mode, fittedBase, fit, zoom) ??
      (deck ? Math.max(fittedBase, fit) * zoom : Math.max(fittedBase * zoom, fit) * clearance);
    const arriving = framed && !readableMotion && !direct && !sharedPose;
    if (standaloneGarage && state.firstFrameShown) {
      arrival.current = arriving ? Math.min(1, arrival.current + Math.min(dt, 0.06) / 1.32) : 1;
      if (arrival.current < 1) invalidate();
    }
    const entry = arriving ? (1 - arrival.current) ** 3 : 0;
    if (framed) {
      const distance = portrait
        ? Math.max(fit * (id === 0 ? 0.83 : 0.805), fittedBase * 0.88)
        : Math.max(fit * 0.943, fittedBase * (aspect > 1.92 ? 0.94 : 0.985));
      radius = Math.max(4.18, (distance + entry * 0.16) * zoom);
    }
    radius *= 1 + move * (portrait ? 0.025 : 0.055);
    if (standaloneGarage && id === 19)
      radius *= frameCountach(at, scissorDoors.lift, portrait, aim);
    const realLift =
      framed && proposed && !profile
        ? Math.max(0.36, (portrait ? 1.76 : 0.95) + pitch * (portrait ? 5.84 : 3.83)) +
          entry * 0.045
        : chapter === 'walk' && proposed && !deck && !profile && !feature && !mechanical
          ? groundLift + (racePortrait ? 0.76 + pitch * 1.6 : Math.max(0, pitch) * 2.3)
          : at.y + radius * Math.sin(angle);
    const targetLift = realLift - at.y;
    const step = returnStep(orbit, readableMotion, invalidate);
    const k =
      step ?? (!current.ready || readableMotion ? 1 : 1 - Math.exp(-Math.min(dt, 0.06) * 11));
    const landing = aim + 0.024 * entry;
    const deltaYaw = Math.atan2(Math.sin(landing - current.yaw), Math.cos(landing - current.yaw));
    current.yaw = direct || !current.ready ? landing : current.yaw + deltaYaw * k;
    current.ready = true;
    orbit.shownYaw = current.yaw - yawOffset;
    current.lift = MathUtils.lerp(current.lift, targetLift, k);
    current.radius = MathUtils.lerp(current.radius, radius, k);
    current.fov = MathUtils.lerp(current.fov, lens, k);
    current.target.lerp(at, k);

    const horizontal = Math.sqrt(Math.max(0.12, current.radius ** 2 - current.lift ** 2));
    camera.position.set(
      current.target.x + Math.sin(current.yaw) * horizontal,
      current.target.y + current.lift,
      current.target.z + Math.cos(current.yaw) * horizontal,
    );
    if (Math.abs(camera.fov - current.fov) > 0.001) {
      camera.fov = current.fov;
      camera.updateProjectionMatrix();
    }
    if (framed || move) {
      const shift = !framed
        ? 0
        : (portrait ? 0.053 : 0.142 - short * 0.062) *
          MathUtils.clamp((zoom - 0.48) / 0.52, 0.18, 1);
      const side = Math.sin(2 * current.yaw);
      const balance =
        ((portrait ? 0.044 : 0.056) * side * (id === 20 || id === 0 ? 1 : 0.74)) /
        Math.max(0.8, zoom);
      const centerOffset = (portrait ? 0.014 : 0.012) * Math.cos(current.yaw);
      const previous = camera.view?.enabled ? camera.view : null;
      const x = framed ? centerOffset - balance : 0;
      const y = move * (framed ? collectionLift(portrait, size.height, short) : 0.012) - shift;
      camera.setViewOffset(
        size.width,
        size.height,
        MathUtils.lerp(previous?.offsetX ?? 0, x * size.width, step ?? 1),
        MathUtils.lerp(previous?.offsetY ?? 0, y * size.height, step ?? 1),
        size.width,
        size.height,
      );
    } else if (camera.view?.enabled) camera.clearViewOffset();
    camera.lookAt(current.target);
    if (feature?.mode === 'wheel') positionWheelMarker(camera, size.width, size.height);
  }, 0.5);
  return null;
}
