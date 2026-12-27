import { standaloneGarage } from '../garagePage/standalone';
import { LIGHTING_LABELS } from '../lighting';
import { useStudioPreset } from './useStudioPreset';
import { useTour } from '../garageStudio/studioTour';
import { useCompactStudio } from '../garageStudio/useCompactStudio';
import { StudioToolDialog } from '../garageStudio/StudioToolDialog';
import { StudioLightControl } from './StudioLightControl';
import { StudioSignature } from '../garageStudio/StudioSignature';
import { useGarageExhibit } from '../garageExhibits/state';
import { ExhibitGallery } from '../garageExhibits/ExhibitGallery';
import { ExhibitControls } from '../garageExhibits/Controls';
import { useAppStore } from '../store';
import { prefersReducedMotion } from '../hooks/reducedMotion';
import { repaintStudio, selectPose, useGarageStudio } from '../garageStudio/state';
import { track, useGarageStudy, resetStudyCamera } from './state';
import './study.css';

export function StudioInvitation({ dragging }: { dragging: boolean }) {
  const glide = useGarageStudy((state) => state.camera === 'glide');
  return (
    <div className="studio-invitation">
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.5"
      >
        <path d="M10 16.4C5.4 16.2 2 14.3 2 12s4.5-4.5 10-4.5 10 2 10 4.5c0 1.9-2.7 3.5-6.2 4.1M8.1 13.3l3 3-3.4 2.9" />
      </svg>
      {glide ? 'Drag through the glide' : dragging ? 'Orbiting' : 'Drag to orbit'}
    </div>
  );
}

export function StudioGlide({ waiting }: { waiting: boolean }) {
  const { camera, playing } = useGarageStudy();
  const reduced = prefersReducedMotion();
  function glide() {
    if (camera === 'glide') {
      if (track.position === 1) track.position = 0;
      useGarageStudy.setState({ playing: !playing && !reduced });
    } else {
      track.position = 0;
      track.entry = 1;
      useGarageStudio.setState({ proposed: false });
      useGarageStudy.setState({
        camera: 'glide',
        playing: !reduced,
      });
    }
    repaintStudio();
  }
  return (
    <>
      <button
        type="button"
        disabled={waiting}
        aria-pressed={reduced ? camera === 'glide' : playing}
        onClick={glide}
      >
        {!reduced && (
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor">
            <path d={playing ? 'M6 5h4v14H6zM14 5h4v14h-4z' : 'M6.5 4.2 20 12l-13.5 7.8Z'} />
          </svg>
        )}
        {reduced
          ? 'Glide view'
          : playing
            ? 'Pause glide'
            : track.position === 1
              ? 'Replay glide'
              : 'Play glide'}
      </button>
      {camera === 'glide' && (
        <button
          type="button"
          className="studio-lineup-alt"
          onClick={() => {
            resetStudyCamera();
            repaintStudio();
          }}
        >
          Free orbit
        </button>
      )}
    </>
  );
}

export function StudioCarMenu({
  waiting,
  compact = false,
  children,
}: {
  waiting: boolean;
  compact?: boolean;
  children?: React.ReactNode;
}) {
  const car = useAppStore((state) => state.carIndex);
  const chapter = useGarageStudio((state) => state.chapter);
  const free = useGarageExhibit((state) => state.exhibit === 'free');
  const camera = useGarageStudy((state) => state.camera);
  const carDetails = free && chapter === 'walk';
  const active = useStudioPreset();
  const menu = standaloneGarage && carDetails ? LIGHTING_LABELS[active] : 'Studio';
  return (
    <StudioToolDialog
      title={compact ? menu : 'Car details'}
      triggerLabel={compact ? menu + ' menu' : undefined}
      icon="chevron"
      triggerClass="studio-rail-trigger"
      panelClass="studio-rail-menu"
    >
      {(close) => (
        <>
          {compact && <ExhibitGallery onChoose={close} />}
          {compact && <StudioLightControl waiting={waiting} onChoose={close} />}
          <StudioSignature car={car} available={carDetails} waiting={waiting} onChoose={close} />
          {children}
          {carDetails && car === 0 && (
            <button
              type="button"
              disabled={waiting}
              aria-pressed={camera === 'deck'}
              onClick={() => {
                close();
                const deck = camera !== 'deck';
                useGarageStudy.setState({ camera: deck ? 'deck' : 'orbit', playing: false });
                if (deck) selectPose(2.48);
                repaintStudio();
              }}
            >
              Rear deck
            </button>
          )}
        </>
      )}
    </StudioToolDialog>
  );
}
export function StudyControls({ waiting }: { waiting: boolean }) {
  const compact = useCompactStudio();
  const inTour = useTour((state) => state.index !== null);
  const contextInMenu = compact && inTour;
  const car = useAppStore((state) => state.carIndex);
  const chapter = useGarageStudio((state) => state.chapter);
  const hasExhibit = useGarageExhibit((state) => state.exhibit !== 'free');
  const context = hasExhibit && (
    <div className="garage-exhibit studio-rail-context">
      <ExhibitControls waiting={waiting} />
    </div>
  );
  return (
    <div className="studio-rail" role="group" aria-label="Studio cameras and exhibits">
      <div className="studio-rail-bar">
        {compact ? (
          <StudioCarMenu compact waiting={waiting}>
            {contextInMenu && context}
          </StudioCarMenu>
        ) : (
          <>
            <ExhibitGallery />
            <StudioLightControl waiting={waiting} />
            {(hasExhibit || chapter !== 'walk') && (
              <StudioSignature car={car} available={false} waiting={waiting} />
            )}
          </>
        )}
      </div>
      {!contextInMenu && context}
    </div>
  );
}
