import '../ui/arrow.css';
import { lazy, Suspense, useEffect } from 'react';
import { CARS } from '../cars';
import { useAppStore } from '../store';
import { useSceneUrl } from '../hooks/useSceneUrl';
import { SceneBoundary } from '../ui/SceneBoundary';
import { GarageStudio } from '../garageStudio/GarageStudio';
import { backToSignal } from './visit';
import '../ui/showroom-layout.css';
import '../ui/garage-responsive.css';
import '../ui/dialog-motion.css';
import './page.css';
import './collection-style.css';
import './arrival.css';
import { cancelArrival } from './waterfront';

const Scene = lazy(() => import('../three/Scene').then((m) => ({ default: m.Scene })));

function Photograph() {
  const car = useAppStore((state) => CARS[state.carIndex]);
  useEffect(() => {
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') backToSignal();
    };
    window.addEventListener('keydown', escape);
    return () => window.removeEventListener('keydown', escape);
  }, []);
  return (
    <main className="garage-arrival">
      <button type="button" onClick={backToSignal} autoFocus>
        <i aria-hidden="true" data-arrow="left" /> Back to portfolio
      </button>
      <h1>{car.name}</h1>
      <img src={'/cars/' + car.file.replace('.glb', '.jpg')} alt={car.name} />
      <p role="status">3D is unavailable on this device.</p>
      <button type="button" onClick={() => location.reload()}>
        Retry 3D
      </button>
      {car.credit && (
        <a href={car.credit.url} target="_blank" rel="noopener">
          Model by {car.credit.author} <i aria-hidden="true" data-arrow="out" />
        </a>
      )}
    </main>
  );
}

const stationary = () => 0;
export function GaragePage() {
  useSceneUrl();
  const theme = useAppStore((state) => state.themeName);
  const unavailable = useAppStore((state) => state.sceneUnavailable);
  useEffect(() => {
    document.body.dataset.theme = theme;
  }, [theme]);
  const failed = useAppStore((state) => !!state.carLoadError);
  useEffect(() => {
    if (unavailable || failed) cancelArrival();
  }, [unavailable, failed]);
  if (unavailable) return <Photograph />;
  return (
    <>
      <SceneBoundary>
        <Suspense fallback={null}>
          <Scene getScrollT={stationary} onCreated={stationary} />
        </Suspense>
      </SceneBoundary>
      <GarageStudio />
    </>
  );
}
