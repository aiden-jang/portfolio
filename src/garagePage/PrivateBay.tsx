import { CARS } from '../cars';
import { BayContext } from './BayContext';
import { selectExhibit } from '../garageExhibits/select';
import { useGarageExhibit } from '../garageExhibits/state';
import { isMechanical } from '../garageExhibits/mechanical';
import { GaragePaint } from './GaragePaint';
import { BayArrival } from './BayArrival';
import { CollectionPanel } from './CollectionPanel';
import { adjacentModel, modelName, showPanel, useCollection, type Panel } from './collection';
import type { RefObject } from 'react';
import { useState, useEffect, useLayoutEffect, useRef } from 'react';
import { Monogram } from '../ui/Brand';
import { ControlIcon } from '../ui/ControlIcon';
import { HeadlightButton } from '../ui/HeadlightButton';
import { StudioCamera } from '../garageStudio/StudioCamera';
import { StudioSignature } from '../garageStudio/StudioSignature';
import { StudioToolDialog } from '../garageStudio/StudioToolDialog';
import { StudioLightControl } from '../garageStudy/StudioLightControl';
import { StudioInvitation } from '../garageStudy/StudyControls';
import { useGarageStudy } from '../garageStudy/state';
import { clearSignatureBookmark, useSignatureBookmark } from '../garageStudio/studioTour';
import { repaintStudio, useGarageStudio } from '../garageStudio/state';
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
  onPhoto: () => void;
  onShare: () => void;
  link: string;
  notice: string;
  dismiss: () => void;
};
const manufacturers: Partial<Record<number, string>> = {
  1: 'Mercedes-Benz',
  15: 'Red Bull Racing',
  20: 'Chevrolet',
};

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
      showPanel(null);
    };
  }, []);
  const [orbited, setOrbited] = useState(false);
  const { id, waiting } = p;
  const camera = useGarageStudy((s) => s.camera);
  const chapter = useGarageStudio((s) => s.chapter);
  const exhibit = useGarageExhibit((s) => s.exhibit);
  const bookmarked = useSignatureBookmark((s) => !!s.snapshot);
  const panel = useCollection((s) => s.panel);
  const previous = useRef<Panel | null>(null);
  const make = manufacturers[id] ?? CARS[id].name.split(' ')[0];
  const blackout = chapter === 'light' && exhibit === 'free';
  const deck = camera === 'deck';
  useLayoutEffect(() => {
    if (!panel && previous.current) {
      const paint =
        previous.current === 'paint' &&
        document.querySelector<HTMLButtonElement>('.bay-paint-trigger:enabled');
      (paint || document.querySelector<HTMLButtonElement>('.bay-name'))?.focus({
        preventScroll: true,
      });
    }
    previous.current = panel;
    repaintStudio();
  }, [panel]);
  function select(next: number) {
    clearSignatureBookmark();
    if (deck || camera === 'glide') useGarageStudy.setState({ camera: 'orbit', playing: false });
    chooseStudioCar(next);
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
          bookmarked ? (
            <StudioSignature car={id} available={false} waiting={waiting} />
          ) : (
            <button type="button" className="bay-return" onClick={() => selectExhibit('free')}>
              {arrow(true)} Back to car
            </button>
          )
        ) : (
          <StudioLightControl waiting={waiting} />
        )}
      </header>
      {p.title ? (
        <h2 className={blackout ? 'bay-exhibit-title' : 'sr-only'} aria-live="polite">
          {id === 15 && exhibit === 'wings' ? 'DRS flap' : p.title}
        </h2>
      ) : (
        <div
          className="bay-type"
          aria-live="polite"
          data-browsing={panel ? true : undefined}
          data-detail={!panel && (deck || camera === 'glide')}
        >
          <Lettering id={id} />
          {panel && (
            <div className="bay-code">
              {make} <b>{id === 20 ? 'TF Sport' : CARS[id].code}</b>
            </div>
          )}
        </div>
      )}
      {!p.title && <BayArrival id={id} initial={p.initial} />}
      {panel && <CollectionPanel id={id} waiting={waiting} panel={panel} select={select} />}
      <footer hidden={!!panel} className="bay-bar" data-secondary={!!p.title || undefined}>
        {p.title && !blackout ? (
          <BayContext waiting={waiting} />
        ) : (
          <div className="bay-cars" role="group" aria-label="Collection">
            <button
              type="button"
              aria-label="Previous car"
              disabled={waiting}
              onClick={() => select(adjacentModel(id, -1))}
            >
              {arrow(true)}
            </button>
            <div className="bay-selection">
              <GaragePaint key={id} id={id} waiting={waiting} />
              <button
                type="button"
                className="bay-name"
                aria-label="Choose car"
                onClick={() => {
                  p.dismiss();
                  showPanel('cars');
                }}
              >
                {modelName(id)}
                <ControlIcon name="chevron" />
              </button>
            </div>
            <button
              type="button"
              aria-label="Next car"
              disabled={waiting}
              onClick={() => select(adjacentModel(id, 1))}
            >
              {arrow(false)}
            </button>
          </div>
        )}
        <div className="bay-guide">
          {waiting && !p.failed && (!p.title || blackout) ? (
            <StudioProgress car={id} pair={false} />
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
          {!p.title && <StudioSignature car={id} available waiting={waiting} />}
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
            {p.title ? (
              <button
                type="button"
                disabled={waiting}
                aria-label="Share shot"
                title="Share shot"
                onClick={p.onShare}
              >
                <ControlIcon name="share" />
              </button>
            ) : (
              <StudioToolDialog
                title="More"
                icon="more"
                triggerClass="bay-more"
                panelClass="bay-menu"
              >
                {(close) => (
                  <div className="bay-menu-body">
                    <HeadlightButton studio waiting={waiting} onChange={repaintStudio} />
                    <button
                      type="button"
                      disabled={waiting}
                      onClick={() => {
                        close();
                        clearSignatureBookmark();
                        useGarageStudio.getState().select('light');
                        useGarageStudio.setState({ proposed: true });
                        useGarageStudy.setState({ look: 'blackout' });
                        repaintStudio();
                      }}
                    >
                      Blackout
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
                  </div>
                )}
              </StudioToolDialog>
            )}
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
