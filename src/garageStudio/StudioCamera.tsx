import { standaloneGarage } from '../garagePage/standalone';
import { rearThreeQuarter, minZoom } from './optics';
import { CARS } from '../config';
import { useGarageExhibit } from '../garageExhibits/state';
import { resetStudyCamera, useGarageStudy } from '../garageStudy/state';
import { clamp } from '../math';
import { useAppStore } from '../store';
import { ControlIcon } from '../ui/ControlIcon';
import { HeadlightButton } from '../ui/HeadlightButton';
import { matchedRearYaw } from './matchedSwap';
import { activeOrbit, repaintStudio, selectPose, useGarageStudio } from './state';
import { StudioToolDialog } from './StudioToolDialog';

const angles = [
  ['Front', 0.65],
  ['Side', Math.PI / 2],
  ['Rear', 2.61],
] as const;

function zoom(by: number) {
  const orbit = activeOrbit();
  orbit.zoom = clamp(orbit.zoom + by, minZoom(), 1.65);
  repaintStudio();
}

export function StudioCamera({ waiting }: { waiting: boolean }) {
  const { chapter, proposed } = useGarageStudio();
  const { exhibit, after } = useGarageExhibit();
  const id = useAppStore((state) => state.carIndex);
  const activePaint = useAppStore((state) => state.activeBodyColor);
  const selectPaint = useAppStore((state) => state.applyBodyColor);
  const walk = chapter === 'walk';
  const fixedView =
    walk && ((exhibit === 'cockpit' && after && id === 10) || (exhibit === 'brakes' && id === 20));

  function setAngle(name: string, yaw: number) {
    resetStudyCamera();
    if (name === 'Rear' && walk && exhibit === 'free') {
      if (id === 8) {
        selectPose(2.49);
        Object.assign(activeOrbit(), { pitch: 0.18, zoom: 0.94 });
      } else {
        if (!standaloneGarage) useGarageStudy.setState({ camera: 'profile' });
        activeOrbit().zoom = 1;
        selectPose(standaloneGarage ? rearThreeQuarter : matchedRearYaw);
      }
    } else {
      if (standaloneGarage) activeOrbit().zoom = 1;
      selectPose(yaw);
    }
  }

  return (
    <StudioToolDialog
      title="Camera"
      icon="frame"
      triggerClass="studio-camera-trigger"
      panelClass="studio-camera-panel"
    >
      {() => (
        <>
          {walk && !fixedView && (
            <div className="studio-camera-row studio-compare" role="group" aria-label="Height">
              <span className="studio-camera-label">Height</span>
              <div>
                {['Standard', 'Wheel'].map((name, index) => (
                  <button
                    key={name}
                    aria-label={`${name} height`}
                    aria-pressed={proposed === Boolean(index)}
                    onClick={() => {
                      if (index === 0 && useGarageExhibit.getState().aligned)
                        useGarageExhibit.setState({ aligned: false });
                      useGarageStudio.setState({ proposed: Boolean(index) });
                      repaintStudio();
                    }}
                  >
                    {name}
                  </button>
                ))}
              </div>
            </div>
          )}
          {!fixedView && (
            <div
              className="studio-camera-row studio-angles"
              role="group"
              aria-label="Camera angles"
            >
              <span className="studio-camera-label">View</span>
              <div>
                {angles.map(([name, yaw]) => (
                  <button key={name} disabled={waiting} onClick={() => setAngle(name, yaw)}>
                    {name}
                  </button>
                ))}
              </div>
            </div>
          )}
          <div className="studio-camera-row" role="group" aria-label="Zoom">
            <span className="studio-camera-label">Zoom</span>
            <div>
              <button aria-label="Zoom out" onClick={() => zoom(0.1)}>
                <ControlIcon name="zoomOut" />
              </button>
              <button aria-label="Zoom in" onClick={() => zoom(-0.1)}>
                <ControlIcon name="zoom" />
              </button>
            </div>
          </div>
          {standaloneGarage && walk && exhibit === 'free' && (
            <HeadlightButton
              studio
              waiting={waiting}
              onChange={repaintStudio}
              label="Pop-up headlights"
            />
          )}
          {!standaloneGarage && chapter === 'light' && !CARS[id].fixedLivery && (
            <div className="studio-camera-row">
              <span className="studio-camera-label">Paint</span>
              <button
                onClick={() => selectPaint(activePaint === '#3f464e' ? 'original' : '#3f464e')}
              >
                {activePaint === '#3f464e' ? 'Original paint' : 'Graphite paint'}
              </button>
            </div>
          )}
        </>
      )}
    </StudioToolDialog>
  );
}
