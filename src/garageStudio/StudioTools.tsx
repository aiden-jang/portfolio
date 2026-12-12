import { useGarageStudy } from '../garageStudy/state';
import { repaintStudio, selectPose, useGarageStudio } from './state';
import type { MouseEventHandler } from 'react';
import { useGarageExhibit } from '../garageExhibits/state';
import { isMechanical } from '../garageExhibits/mechanical';
import { F40_INDEX } from '../config';
import { useAppStore } from '../store';
import { HeadlightButton } from '../ui/HeadlightButton';
import { ControlIcon } from '../ui/ControlIcon';
import { StudioViews } from './StudioViews';
import { StudioCamera } from './StudioCamera';
import { StudioToolDialog } from './StudioToolDialog';
import { useCompactStudio } from './useCompactStudio';

type ToolsProps = {
  waiting: boolean;
  pair: boolean;
  viewer: boolean;
  onChoose: MouseEventHandler<HTMLButtonElement>;
  onPhoto: () => void;
  onShare: () => void;
  onStudy: () => void;
};

export function StudioTools({
  waiting,
  pair,
  viewer,
  onChoose,
  onPhoto,
  onShare,
  onStudy,
}: ToolsProps) {
  const compact = useCompactStudio();
  const car = useAppStore((state) => state.carIndex);
  const chapter = useGarageStudio((state) => state.chapter);
  const camera = useGarageStudy((state) => state.camera);
  const exhibit = useGarageExhibit((state) => state.exhibit);
  const cameraTools = !isMechanical(exhibit) && (chapter === 'walk' || chapter === 'light');
  function photoAction(close?: () => void) {
    return (
      <button
        className={compact ? 'studio-compact-photo' : 'studio-desktop-photo'}
        disabled={waiting}
        onClick={() => {
          close?.();
          onPhoto();
        }}
      >
        <ControlIcon name="camera" /> Photo
      </button>
    );
  }
  const controls = pair ? (
    viewer && <StudioViews chapter="lineup" waiting={waiting} viewer />
  ) : (
    <>
      {cameraTools && <StudioCamera waiting={waiting} />}
      {cameraTools && chapter === 'walk' && car === F40_INDEX && (
        <HeadlightButton studio waiting={waiting} onChange={repaintStudio} />
      )}
      <button className="studio-choose-full" onClick={onChoose}>
        <ControlIcon name="car" /> Choose car
      </button>
    </>
  );
  const actions = (
    <>
      {!compact && photoAction()}
      <StudioToolDialog
        title={compact ? 'More' : 'Advanced'}
        icon="more"
        triggerClass="studio-advanced-trigger"
        panelClass="studio-advanced"
      >
        {(close) => (
          <>
            {compact && photoAction(close)}
            {chapter === 'walk' && exhibit === 'free' && (
              <button
                disabled={waiting}
                aria-pressed={camera === 'profile'}
                onClick={() => {
                  close();
                  const next = camera === 'profile' ? 'orbit' : 'profile';
                  useGarageStudy.setState({ camera: next, playing: false });
                  if (next === 'profile') selectPose(Math.PI / 2);
                  repaintStudio();
                }}
              >
                Long lens
              </button>
            )}
            <button
              disabled={waiting}
              onClick={() => {
                close();
                onShare();
              }}
            >
              Share shot
            </button>
            <button
              disabled={waiting || pair}
              onClick={() => {
                close();
                onStudy();
              }}
            >
              Render study
            </button>
          </>
        )}
      </StudioToolDialog>
    </>
  );
  return (
    <div className="garage-studio-row studio-tools" aria-label="Garage tools" role="group">
      {viewer ? <div className="studio-view-controls">{controls}</div> : controls}
      {viewer ? <div className="studio-view-actions">{actions}</div> : actions}
    </div>
  );
}
