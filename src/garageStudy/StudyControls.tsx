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
import { track, useGarageStudy, type StudyCamera } from './state';
import './study.css';

export function StudioInvitation({ dragging }: { dragging: boolean }) {
  const glide = useGarageStudy((state) => state.camera === 'glide');
  return (
    <div className="studio-invitation">
      {glide ? 'Drag through the glide' : dragging ? 'Orbiting' : 'Drag to orbit'}
    </div>
  );
}

export function StudyControls({ waiting }: { waiting: boolean }) {
  const compact = useCompactStudio();
  const inTour = useTour((state) => state.index !== null);
  const contextInMenu = compact && inTour;
  const car = useAppStore((state) => state.carIndex);
  const chapter = useGarageStudio((state) => state.chapter);
  const { camera, playing } = useGarageStudy();
  const pair = chapter === 'lineup';
  const reduced = prefersReducedMotion();
  const hasExhibit = useGarageExhibit((state) => state.exhibit !== 'free');
  function choose(view: StudyCamera) {
    const next = camera === view ? 'orbit' : view;
    useGarageStudy.setState({ camera: next, playing: false });
    if (next === 'profile') selectPose(Math.PI / 2);
    if (next === 'deck') selectPose(2.48);
    repaintStudio();
  }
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
  const carDetails = !hasExhibit && chapter === 'walk';

  const signature = (close?: () => void) => (
    <StudioSignature car={car} available={carDetails} waiting={waiting} onChoose={close} />
  );

  const context = hasExhibit ? (
    <div className="garage-exhibit studio-rail-context">
      <ExhibitControls waiting={waiting} />
    </div>
  ) : pair ? (
    <div className="studio-rail-context" role="group" aria-label="Studio cameras">
      <button
        type="button"
        disabled={waiting}
        aria-pressed={reduced ? camera === 'glide' : playing}
        onClick={glide}
      >
        {reduced
          ? 'Glide view'
          : playing
            ? 'Pause glide'
            : track.position === 1
              ? 'Replay glide'
              : 'Play glide'}
      </button>
      {camera === 'glide' && (
        <button type="button" onClick={() => choose('glide')}>
          Free orbit
        </button>
      )}
    </div>
  ) : null;

  return (
    <div className="studio-rail" role="group" aria-label="Studio cameras and exhibits">
      <div className="studio-rail-bar" key={compact ? 'compact' : 'wide'}>
        {!compact && (
          <>
            <ExhibitGallery />
            <StudioLightControl waiting={waiting} />
            {!carDetails && signature()}
          </>
        )}
        {(compact || carDetails) && (
          <StudioToolDialog
            title={compact ? 'Studio' : 'Car details'}
            triggerLabel={compact ? 'Studio menu' : undefined}
            icon="chevron"
            triggerClass="studio-rail-trigger"
            panelClass="studio-rail-menu"
          >
            {(close) => (
              <>
                {compact && <ExhibitGallery onChoose={close} />}
                {compact && <StudioLightControl waiting={waiting} onChoose={close} />}
                {signature(close)}
                {contextInMenu && context}
                {carDetails && car === 0 && (
                  <button
                    type="button"
                    disabled={waiting}
                    aria-pressed={camera === 'deck'}
                    onClick={() => {
                      close();
                      choose('deck');
                    }}
                  >
                    Rear deck
                  </button>
                )}
              </>
            )}
          </StudioToolDialog>
        )}
      </div>
      {!contextInMenu && context}
    </div>
  );
}
