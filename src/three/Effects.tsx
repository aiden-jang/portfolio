import { standaloneGarage } from '../garagePage/standalone';
import { bayLighting } from '../garagePage/room';
import { hasHeldStudioFrame, paintStudioCut } from '../garageStudio/studioCut';
import { useGarageExhibit } from '../garageExhibits/state';
import { useGarageStudio } from '../garageStudio/state';
import { isOpeningStudio } from '../lighting';
import { studioSurfacesReady } from './studio/textures';
import { useFrame, useThree } from '@react-three/fiber';
import {
  BlendFunction,
  BloomEffect,
  EffectComposer,
  EffectPass,
  RenderPass,
  SMAAEffect,
  ToneMappingEffect,
  ToneMappingMode,
} from 'postprocessing';
import { memo, useLayoutEffect, useRef } from 'react';
import { HalfFloatType, NoToneMapping } from 'three';
import type { EventDispatcher } from 'three';
import { useLineup } from '../lineup/state';
import { THEMES } from '../config';
import { SCENE_ACTIVITY_EVENT } from './useSceneActivity';
import { smoothTowards } from '../math';
import { useAppStore } from '../store';
import { useCarTypeOverlap } from './useCarTypeOverlap';
import { useCarSwapBlend } from './useCarSwapBlend';
import { useCarMatte } from './useCarMatte';

const TRANSITION_RATE = 2.5;
const BLOOM_RADIUS = 0.6;

// Reuse the existing renderer; a second context probe can block startup on slower devices.
export const Effects = memo(function Effects() {
  const primed = useRef(false);
  const matte = useCarMatte();
  const posterScroll = useRef(0);
  const drawTypeOverlap = useCarTypeOverlap(matte.lift);
  const blendCarSwap = useCarSwapBlend();
  const { gl, scene, camera, size, invalidate } = useThree();
  const studioActive = useGarageStudio((s) => s.active);
  const smoothDetail = useGarageExhibit((s) => s.exhibit === 'clarity' && s.smoothEdges);
  const pipeline = useRef<{ composer: EffectComposer; bloom: BloomEffect } | null>(null);
  const currentStrength = useRef(THEMES.dusk.bloomStrength);
  const currentThreshold = useRef(THEMES.dusk.bloomThreshold);

  useLayoutEffect(() => {
    const toneMapping = gl.toneMapping;
    const autoClear = gl.autoClear;
    const composer = new EffectComposer(gl, { multisampling: 0, frameBufferType: HalfFloatType });
    const bloom = new BloomEffect({
      blendFunction: BlendFunction.ADD,
      intensity: currentStrength.current,
      luminanceThreshold: currentThreshold.current,
      luminanceSmoothing: BLOOM_RADIUS,
      mipmapBlur: true,
    });
    const tone = new ToneMappingEffect({ mode: ToneMappingMode.ACES_FILMIC });
    const smaa = new SMAAEffect();
    const loaded = () => invalidate();
    // SMAA emits load for its lookup textures, but its published event map omits it.
    const smaaEvents = smaa as unknown as EventDispatcher<{ load: object }>;
    smaaEvents.addEventListener('load', loaded);
    gl.toneMapping = NoToneMapping;
    composer.addPass(new RenderPass(scene, camera));
    // Preserve HDR bloom and tone mapping before the separate SMAA edge pass.
    composer.addPass(new EffectPass(camera, bloom, tone));
    composer.addPass(new EffectPass(camera, smaa));
    pipeline.current = { composer, bloom };
    window.dispatchEvent(new Event(SCENE_ACTIVITY_EVENT));
    return () => {
      pipeline.current = null;
      smaaEvents.removeEventListener('load', loaded);
      composer.dispose();
      gl.toneMapping = toneMapping;
      gl.autoClear = autoClear;
    };
  }, [gl, scene, camera, invalidate]);

  useLayoutEffect(() => {
    pipeline.current?.composer.setSize(size.width, size.height);
    invalidate();
  }, [size.width, size.height, gl, scene, camera, invalidate]);

  useLayoutEffect(() => {
    const graph = pipeline.current;
    if (!graph) return;
    const context = gl.getContext();
    let samples = 0;
    if (studioActive && smoothDetail && 'getInternalformatParameter' in context) {
      const supported = context.getInternalformatParameter(
        context.RENDERBUFFER,
        context.RGBA16F,
        context.SAMPLES,
      ) as Int32Array | null;
      samples = supported?.find((value) => value <= 4 && value > 1) ?? 0;
    }
    graph.composer.multisampling = samples;
    invalidate();
  }, [studioActive, smoothDetail, gl, scene, camera, invalidate]);

  useFrame((state, dt) => {
    const graph = pipeline.current;
    if (!graph) return;
    const { isCarLoading, carLoadError, refs } = useAppStore.getState();
    const pair = useLineup.getState();
    const studio = useGarageStudio.getState();
    // Avoid drawing the empty room and its reflection behind an opaque loading image.
    if (studioActive) {
      if (pair.active && pair.status === 'loading' && hasHeldStudioFrame()) return;
      if (standaloneGarage && !studio.firstFrameShown) {
        if (!scene.environment) return;
        // Match the HDR pass while the opening car's detail maps are finishing.
        if (!primed.current && isCarLoading && refs.carModel && !pair.active) {
          primed.current = true;
          const target = gl.getRenderTarget();
          const face = gl.getActiveCubeFace();
          const level = gl.getActiveMipmapLevel();
          try {
            gl.setRenderTarget(graph.composer.inputBuffer);
            gl.compile(refs.carModel, camera, scene);
          } finally {
            gl.setRenderTarget(target, face, level);
          }
        }
      }
      if (!pair.active && !studio.firstFrameShown && isCarLoading) return;
    } else if (refs.onOpeningFrame && document.body.hasAttribute('data-opening-poster')) {
      // A late model can become ready in the middle of the first swipe. Keep the
      // still until the camera has a stationary frame, including on the way back.
      const moving = posterScroll.current !== scrollY;
      posterScroll.current = scrollY;
      if (isCarLoading || document.documentElement.hasAttribute('data-showroom-parked')) return;
      if (moving && state.frameloop === 'always') return;
    }
    const target = THEMES.studio;
    const k = Math.min(1, dt * TRANSITION_RATE);
    currentStrength.current = smoothTowards(currentStrength.current, target.bloomStrength, k);
    currentThreshold.current = smoothTowards(currentThreshold.current, target.bloomThreshold, k);
    const appState = useAppStore.getState();
    const bay = bayLighting();
    const night =
      isOpeningStudio(appState) && appState.themeName === 'night' && !studioActive && !pair.active;
    graph.bloom.intensity = bay ? 0.519 : night ? 0.315 : currentStrength.current;
    graph.bloom.luminanceMaterial.threshold = bay ? 0.58 : night ? 0.74 : currentThreshold.current;
    const autoClear = gl.autoClear;
    gl.autoClear = true;
    try {
      if (drawTypeOverlap.current) drawTypeOverlap.current(state, graph.composer, dt);
      else graph.composer.render(dt);
    } finally {
      gl.autoClear = autoClear;
    }
    matte.drawn.current?.();
    blendCarSwap(gl.domElement);
    if (studioActive) {
      paintStudioCut(
        gl.domElement,
        pair.active ? pair.status === 'loading' : isCarLoading,
        pair.active ? pair.status === 'failed' : !!carLoadError,
      );
      const app = useAppStore.getState();
      if (
        !useGarageStudio.getState().firstFrameShown &&
        !isCarLoading &&
        !carLoadError &&
        app.renderedCarIndex === app.carIndex &&
        refs.carModel &&
        studioSurfacesReady(state.size.width < 768, bayLighting() ? 'night' : 'studio')
      )
        useGarageStudio.setState({ firstFrameShown: true });
    }
    if (refs.onOpeningFrame && !isCarLoading && refs.carModel) {
      const theme = studioActive || pair.active ? 'studio' : appState.themeName;
      if (!isOpeningStudio(appState) || studioSurfacesReady(state.size.width < 768, theme))
        refs.onOpeningFrame();
    }
  }, 1);

  return null;
});
