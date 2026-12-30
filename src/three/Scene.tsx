import { standaloneGarage } from '../garagePage/standalone';
import { useBayLighting } from '../garagePage/room';
import { usePhotoMode } from '../ui/photo/state';
import { PhotoCapture } from './PhotoCapture';
import { LoadingBar } from '../ui/LoadingBar';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import { F40_INDEX, THEMES } from '../config';
import { Car } from './Car';
import { CameraRig } from './CameraRig';
import type { LineupModels } from '../lineup/LineupScene';
import { lazy, Suspense, useEffect, useRef } from 'react';
import { Floor } from './Floor';
import { Lights } from './Lights';
import { useAppStore } from '../store';
import { useParkedShowroom, useScenePaused } from './useScenePaused';
import { useSceneActivity } from './useSceneActivity';
import { isOpeningStudio } from '../lighting';
import { openingSkyline } from './studio/textures';
import { City } from './studio/City';
import { StudioRoom } from './studio/StudioRoom';
import { SceneHealth } from './SceneHealth';
import { useGarageStudio } from '../garageStudio/state';
import { StudioRig } from '../garageStudio/StudioRig';
import { useLineup } from '../lineup/state';

const Effects = lazy(() => import('./Effects').then((module) => ({ default: module.Effects })));

const LineupScene = lazy(() =>
  import('../lineup/LineupScene').then((module) => ({
    default: module.LineupScene,
  })),
);

type Props = {
  getScrollT: () => number;
  onCreated: () => void;
};

export function Scene({ getScrollT, onCreated }: Props) {
  // Let the F40 download and decode before compiling the showroom and its reflection.
  const loadingInitialF40 = useAppStore(
    (state) =>
      !standaloneGarage &&
      state.carIndex === F40_INDEX &&
      state.isCarLoading &&
      !state.refs.carModel,
  );
  const paused = useScenePaused();
  const active = useSceneActivity();
  const parkedShowroom = useParkedShowroom();
  const sectionIndex = useAppStore((state) => state.sectionIndex);
  const openingStudio = useAppStore(isOpeningStudio);
  const lineup = useLineup((state) => state.active);
  const garageStudio = useGarageStudio((state) => state.active);
  const photo = usePhotoMode((state) => state.active);
  const coveredOpening = parkedShowroom && !photo && !lineup && !garageStudio;
  const parked = useRef<LineupModels | null>(null);
  useEffect(() => {
    if (!garageStudio) return;
    return () => {
      parked.current?.dispose();
      parked.current = null;
    };
  }, [garageStudio]);
  const theme = useAppStore((s) => s.themeName);
  const bay = useBayLighting();
  const exterior = openingStudio && !lineup && !garageStudio && openingSkyline(theme);
  const studio = openingStudio || lineup || garageStudio;
  return (
    <>
      <Canvas
        aria-hidden="true"
        frameloop={
          loadingInitialF40 || coveredOpening
            ? 'never'
            : paused || !active || (sectionIndex > 0 && !lineup && !garageStudio)
              ? 'demand'
              : 'always'
        }
        className="portfolio-scene !fixed inset-0 z-0"
        // Measure the fixed layout, so scaling a parked frame never clears its WebGL buffer.
        resize={{ scroll: false, offsetSize: true }}
        style={coveredOpening ? { pointerEvents: 'none' } : undefined}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
        camera={{ fov: 35, near: 0.1, far: 200, position: [0, 2, 10] }}
        onCreated={({ gl }) => {
          gl.debug.checkShaderErrors = import.meta.env.DEV;
          gl.setPixelRatio(Math.min(window.devicePixelRatio, 2));
          gl.outputColorSpace = THREE.SRGBColorSpace;
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = THEMES.dusk.exposure;
          gl.setClearColor(THEMES.dusk.bg, 1);
          onCreated();
        }}
      >
        <SceneHealth />
        <PhotoCapture />
        <Lights />
        {studio &&
          !loadingInitialF40 &&
          (bay ? (
            <City key={bay} skyline="midtown.jpg" mood={bay} />
          ) : exterior ? (
            <City key={exterior} skyline={exterior} />
          ) : (
            <StudioRoom />
          ))}
        {lineup ? (
          <Suspense fallback={<Floor studio lineup={null} />}>
            <LineupScene parked={parked} />
          </Suspense>
        ) : (
          !loadingInitialF40 && <Floor studio={studio} />
        )}
        <Car />
        <CameraRig getScrollT={getScrollT} lineup={lineup || garageStudio} />
        {garageStudio && <StudioRig />}
        <Suspense fallback={null}>{!loadingInitialF40 && <Effects />}</Suspense>
      </Canvas>
      <LoadingBar />
    </>
  );
}
