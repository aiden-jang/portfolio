import { openLinkedExhibit } from './garageExhibits/select';
import { PhotoMode } from './ui/photo/PhotoMode';
import { usePhotoMode } from './ui/photo/state';
import { publicAnalyticsUrl } from './analytics';
import { lazy, Suspense, useEffect } from 'react';
import { Analytics } from '@vercel/analytics/react';
import { SpeedInsights } from '@vercel/speed-insights/react';
import { flushSync } from 'react-dom';
import { useNavigation } from './hooks/useNavigation';
import { DEFAULT_CAR_INDEX } from './config';
import { useOpeningRenderer, useShowroomEntry } from './hooks/useShowroomEntry';
import { useSceneUrl } from './hooks/useSceneUrl';
import { CarControls } from './ui/CarControls';
import { useShowroomTransition } from './hooks/useShowroomTransition';
import { useHomeFormat } from './ui/useHomeFormat';
import { PortfolioHeader } from './ui/PortfolioHeader';
import { replayOpeningOrbit } from './three/openingPlayback';
import { CommandMenu } from './ui/CommandMenu';
import { CarLoadNotice } from './ui/CarLoadNotice';
import { SceneBoundary } from './ui/SceneBoundary';
import { Sections } from './ui/Sections';
import { useAppStore } from './store';
import { useLineup } from './lineup/state';
import { GarageEntry } from './garageStudio/GarageEntry';
import { useGarageStudio, startFromLink } from './garageStudio/state';
import { OpeningPoster } from './ui/OpeningPoster';
import './ui/reading-flow.css';
import './ui/dialog-motion.css';
import './ui/showroom-layout.css';
import './ui/creative/creative.css';
import './ui/reading-presentation.css';
import './ui/garage-responsive.css';
import './ui/studio-layout.css';
import './ui/studio-motion.css';
import './ui/showcase/showcase.css';
import './ui/car-zoom.css';
import './ui/cinematic-presentation.css';
import './ui/featured-work.css';
import './ui/featured-story.css';

const AgentProfile = lazy(() =>
  import('../work/AgentProfile').then((m) => ({ default: m.AgentProfile })),
);
const Lineup = lazy(() => import('./lineup/Lineup').then((m) => ({ default: m.Lineup })));
const RenderStudy = lazy(() =>
  import('./ui/RenderStudy').then((m) => ({ default: m.RenderStudy })),
);
const Scene = lazy(() => import('./three/Scene').then((m) => ({ default: m.Scene })));

// `?clean` strips the DOM chrome, for capturing the OG image against a bare canvas.
const isCleanMode =
  typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('clean');

export function App() {
  const { getScrollT, scrollToSection } = useNavigation(isCleanMode);
  const { agent, changeFormat, setAgent } = useHomeFormat();
  const photoMode = usePhotoMode((state) => state.active);
  const renderStudy = useAppStore((state) => state.renderFinish !== null);
  const lineup = useLineup((state) => state.active);
  const garageStudio = useGarageStudio((state) => state.active);
  const showScene = useShowroomEntry(isCleanMode || garageStudio || lineup);
  const corvette = useAppStore((s) => s.carIndex === DEFAULT_CAR_INDEX);
  const { renderScene, onSceneCreated } = useOpeningRenderer(
    showScene,
    isCleanMode || garageStudio || lineup || photoMode || renderStudy || !corvette,
  );
  useSceneUrl();
  const theme = useAppStore((state) => state.themeName);
  useEffect(() => {
    document.body.dataset.theme = theme;
    try {
      sessionStorage.setItem('portfolio-light', theme);
    } catch {
      // The current scene and its share URL still work without storage.
    }
  }, [theme]);
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (params.get('garage') === 'studio' && !location.hash && !useGarageStudio.getState().active) {
      startFromLink(params);
      openLinkedExhibit();
    }
  }, []);
  useShowroomTransition();

  return (
    <>
      <a
        href="#scroll"
        hidden={lineup || garageStudio || agent}
        className="
          sr-only focus:not-sr-only
          focus:fixed focus:top-4 focus:left-4 focus:z-[60] focus:pointer-events-auto
          focus:px-4 focus:py-2 focus:rounded-full
          focus:bg-[var(--color-bg)] focus:border focus:border-[var(--color-neon)]
          focus:font-[var(--font-mono)] focus:text-[0.72rem] focus:tracking-[0.2em]
          focus:uppercase focus:text-[var(--color-fg)] focus:no-underline
        "
      >
        Skip to content
      </a>
      {renderScene && (
        <SceneBoundary>
          <Suspense
            fallback={
              <p className="scene-loading-note" role="status">
                Bringing in the car. Everything else is ready.
              </p>
            }
          >
            <Scene getScrollT={getScrollT} onCreated={onSceneCreated} />
          </Suspense>
        </SceneBoundary>
      )}
      {!isCleanMode && (
        <>
          {!garageStudio && <OpeningPoster />}
          <div
            className="portfolio-chrome"
            ref={(element) => {
              if (element) element.inert = photoMode || renderStudy || lineup || garageStudio;
            }}
          >
            <PortfolioHeader
              agent={agent}
              onFormat={changeFormat}
              onLink={(id) => {
                // Restore focusability before measuring and focusing the destination.
                if (agent) flushSync(() => setAgent(false));
                if (location.hash !== '#' + id) history.pushState(null, '', '#' + id);
                if (id === 'sec-intro') replayOpeningOrbit();
                scrollToSection(id);
                const section = document.getElementById(id);
                const target =
                  id === 'sec-contact'
                    ? section
                    : section?.querySelector<HTMLElement>('h1, h2:not(.sr-only), h3');
                if (target) {
                  target.tabIndex = -1;
                  target.focus({ preventScroll: true });
                }
              }}
            />
            {agent && (
              <div className="home-profile" tabIndex={0} role="region" aria-label="Agent view">
                <Suspense fallback={<p role="status">Loading portfolio…</p>}>
                  <AgentProfile />
                </Suspense>
              </div>
            )}
            <div
              className="human-view"
              aria-hidden={agent || undefined}
              ref={(node) => {
                if (node) node.inert = agent;
              }}
            >
              {showScene && <CarControls />}
              <Sections />
              <CarLoadNotice />
            </div>
            <CommandMenu onSection={scrollToSection} />
          </div>
          <PhotoMode />
          <Suspense fallback={null}>
            {renderStudy && !garageStudio && <RenderStudy />}
            {lineup && !garageStudio && <Lineup />}
          </Suspense>
          {garageStudio && <GarageEntry />}
        </>
      )}
      <Analytics beforeSend={publicAnalyticsUrl} />
      <SpeedInsights beforeSend={publicAnalyticsUrl} route="/" />
    </>
  );
}
