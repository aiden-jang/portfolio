import { BayContext } from './BayContext';
import { selectExhibit } from '../garageExhibits/select';
import { useGarageExhibit } from '../garageExhibits/state';
import { isMechanical } from '../garageExhibits/mechanical';
import { GaragePaint } from './GaragePaint';
import { BayArrival } from './BayArrival';
import { rearThreeQuarter } from '../garageStudio/optics';
import type { MouseEventHandler, RefObject } from 'react';
import { useState, useEffect } from 'react';
import { CARS, GARAGE_INDICES } from '../config';
import { Monogram } from '../ui/Brand';
import { ControlIcon } from '../ui/ControlIcon';
import { HeadlightButton } from '../ui/HeadlightButton';
import { StudioCamera } from '../garageStudio/StudioCamera';
import { StudioSignature } from '../garageStudio/StudioSignature';
import { StudioToolDialog } from '../garageStudio/StudioToolDialog';
import { StudioLightControl } from '../garageStudy/StudioLightControl';
import { ExhibitGallery } from '../garageExhibits/ExhibitGallery';
import { StudioInvitation } from '../garageStudy/StudyControls';
import { useGarageStudy } from '../garageStudy/state';
import { clearSignatureBookmark, useSignatureBookmark, useTour } from '../garageStudio/studioTour';
import { type Chapter, repaintStudio, selectPose, useGarageStudio } from '../garageStudio/state';
import { chooseStudioCar } from '../garageStudio/matchedSwap';
import { StudioProgress } from '../garageStudio/StudioLoading';
import { StudioShotLink } from '../garageStudio/StudioShotLink';
import { Lettering } from './Lettering';
import './private.css';

type Props = {
  id: number;
  waiting: boolean;
  initial: boolean;
  title?: string;
  dragging: boolean;
  failed: boolean;
  exit: RefObject<HTMLButtonElement>;
  onExit: () => void;
  onChoose: MouseEventHandler<HTMLButtonElement>;
  onChapter: (name: Chapter) => void;
  onPhoto: () => void;
  onStudy: () => void;
  onShare: () => void;
  link: string;
  notice: string;
  dismiss: () => void;
};
const order = [...new Set([0, 20, 18, 1, ...GARAGE_INDICES, ...CARS.map((_, id) => id)])];

function arrow(reverse: boolean) {
  return (
    <svg
      aria-hidden="true"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      style={{ transform: reverse ? 'rotate(180deg)' : undefined }}
    >
      <path d="M2 12H22M15 5l7 7-7 7" />
    </svg>
  );
}

export default function PrivateBay(p: Props) {
  useEffect(() => {
    const focusMode = (e: Event) =>
      document.documentElement.classList.toggle('bay-keyboard', e.type === 'keydown');
    window.addEventListener('keydown', focusMode, true);
    window.addEventListener('pointerdown', focusMode, true);
    return () => {
      window.removeEventListener('keydown', focusMode, true);
      window.removeEventListener('pointerdown', focusMode, true);
      document.documentElement.classList.remove('bay-keyboard');
    };
  }, []);
  const [orbited, setOrbited] = useState(false);
  const { id, waiting } = p;
  const camera = useGarageStudy((s) => s.camera);
  const chapter = useGarageStudio((s) => s.chapter);
  const exhibit = useGarageExhibit((s) => s.exhibit);
  const bookmarked = useSignatureBookmark((s) => !!s.snapshot);
  const guided = useTour((s) => s.index !== null);
  const blackout = chapter === 'light' && exhibit === 'free';
  const model = id === 20 ? 'Corvette C8.R' : CARS[id].name;
  const deck = camera === 'deck';
  const cycle = (step: number) => {
    clearSignatureBookmark();
    chooseStudioCar(order[(order.indexOf(id) + step + order.length) % order.length]);
  };
  function lens(next: 'deck' | 'profile' | 'orbit') {
    useGarageStudy.setState({ camera: next, playing: false });
    if (next === 'deck') selectPose(2.48);
    if (next === 'orbit' && deck) selectPose(rearThreeQuarter);
    useGarageStudio.getState().orbit.zoom = 1;
    repaintStudio();
  }
  return (
    <>
      <header className="bay-nav">
        <button
          type="button"
          className="bay-exit"
          ref={p.exit}
          onClick={p.onExit}
          aria-label="Back to portfolio"
        >
          <Monogram />
          <span>{arrow(true)} Portfolio</span>
        </button>
        {p.title ? (
          !guided &&
          (bookmarked ? (
            <StudioSignature car={id} available={false} waiting={waiting} />
          ) : (
            <button type="button" className="bay-return" onClick={() => selectExhibit('free')}>
              {arrow(true)} Back to car
            </button>
          ))
        ) : (
          <StudioLightControl waiting={waiting} />
        )}
      </header>
      {p.title ? (
        <h2 className="bay-exhibit-title" aria-live="polite">
          {p.title}
        </h2>
      ) : (
        <div className="bay-type" aria-live="polite" data-detail={deck || camera === 'glide'}>
          <Lettering id={id} />
        </div>
      )}
      {!p.title && <BayArrival id={id} initial={p.initial} />}
      <footer className="bay-bar" data-secondary={!!p.title || undefined}>
        {p.title && !blackout ? (
          <BayContext waiting={waiting} />
        ) : (
          <div className="bay-cars" role="group" aria-label="Collection">
            <button
              type="button"
              aria-label="Previous car"
              disabled={waiting}
              onClick={() => cycle(-1)}
            >
              {arrow(true)}
            </button>
            <div className="bay-selection">
              <GaragePaint key={id} id={id} waiting={waiting} />
              <button
                type="button"
                className="bay-name"
                aria-label="Choose car"
                aria-haspopup="dialog"
                onClick={p.onChoose}
              >
                {model}
                <ControlIcon name="chevron" />
              </button>
            </div>
            <button type="button" aria-label="Next car" disabled={waiting} onClick={() => cycle(1)}>
              {arrow(false)}
            </button>
          </div>
        )}
        <div className="bay-guide">
          {waiting && !p.failed && (!p.title || (chapter === 'lineup' && exhibit === 'free')) ? (
            <StudioProgress car={id} pair={chapter === 'lineup'} />
          ) : (
            !orbited &&
            !p.title && (
              <div
                className="bay-hint"
                onTransitionEnd={(e) => {
                  if (e.propertyName === 'opacity' && p.dragging) setOrbited(true);
                }}
              >
                <StudioInvitation dragging={p.dragging} />
              </div>
            )
          )}
        </div>
        <div className="bay-tools">
          {!p.title &&
            (deck ? (
              <button type="button" onClick={() => lens('orbit')}>
                Back to car
              </button>
            ) : (
              <StudioSignature car={id} available waiting={waiting} />
            ))}
          <div className="bay-actions">
            {(chapter === 'light' || chapter === 'walk') && !isMechanical(exhibit) && (
              <StudioCamera waiting={waiting} />
            )}
            <button
              type="button"
              className="bay-photo"
              disabled={waiting}
              onClick={p.onPhoto}
              aria-label="Photo"
              title="Photo"
            >
              <ControlIcon name="camera" />
            </button>
            <StudioToolDialog
              title="More"
              icon="more"
              triggerClass="bay-more"
              panelClass="bay-menu"
            >
              {(close) => (
                <div className="bay-menu-body">
                  {!p.title && (
                    <>
                      <HeadlightButton studio waiting={waiting} onChange={repaintStudio} />
                      {id === 0 && (
                        <button
                          type="button"
                          aria-pressed={deck}
                          onClick={() => {
                            close();
                            lens(deck ? 'orbit' : 'deck');
                          }}
                        >
                          Rear deck
                        </button>
                      )}
                      <button
                        type="button"
                        aria-pressed={camera === 'profile'}
                        onClick={() => {
                          close();
                          lens(camera === 'profile' ? 'orbit' : 'profile');
                        }}
                      >
                        Long lens
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          close();
                          p.onChapter('lineup');
                        }}
                      >
                        Lineup
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          close();
                          p.onChapter('detail');
                        }}
                      >
                        {[10, 15, 16].includes(id) ? 'Details' : 'Explore RB16B'}
                      </button>
                    </>
                  )}
                  <ExhibitGallery onChoose={close} />
                  <button
                    type="button"
                    disabled={waiting}
                    onClick={() => {
                      close();
                      p.onStudy();
                    }}
                  >
                    Render study
                  </button>
                  <button
                    type="button"
                    disabled={waiting}
                    onClick={() => {
                      close();
                      p.onShare();
                    }}
                  >
                    Share shot
                  </button>
                  <div className="bay-keys">
                    <span>Orbit with arrow keys</span>
                    {(!p.title || blackout) && !CARS[id].fixedLivery && <span>C for paint</span>}
                    <span>Esc to exit</span>
                  </div>
                </div>
              )}
            </StudioToolDialog>
          </div>
        </div>
        {(p.link || p.notice) && (
          <div className="bay-share">
            <p role="status">{p.notice}</p>
            {p.link && <StudioShotLink value={p.link} onClose={p.dismiss} />}
          </div>
        )}
      </footer>
    </>
  );
}
