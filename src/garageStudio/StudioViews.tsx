import { StudioGlide } from '../garageStudy/StudyControls';
import { useGarageExhibit } from '../garageExhibits/state';
import { resetStudyCamera } from '../garageStudy/state';
import { useAppStore } from '../store';
import { ControlIcon } from '../ui/ControlIcon';
import { detailCars, repaintStudio, selectPose, useGarageStudio } from './state';

const choices: Record<'detail' | 'lineup', [string, string]> = {
  detail: ['Full car', 'Close-up'],
  lineup: ['Ground view', 'Overhead'],
};
export function StudioViews({
  chapter,
  waiting,
  viewer = false,
}: {
  viewer?: boolean;
  chapter: 'lineup' | 'detail';
  waiting: boolean;
}) {
  const { proposed, guides, selectCar } = useGarageStudio();
  const id = useAppStore((s) => s.carIndex);
  const { exhibit, after, aligned } = useGarageExhibit();
  const porsche = exhibit === 'porsche' && after;
  const pair = chapter === 'lineup';
  const drsOpen = useAppStore((s) => s.drsOpen);
  const raised = useAppStore((s) => s.headlightsRaised);
  const hasDRS = useAppStore((s) => s.hasDRS);
  const hasHeadlights = useAppStore((s) => s.hasPopupHeadlights);
  const popups = id === 10;
  const partActive = popups ? raised : drsOpen;
  const partReady = popups ? hasHeadlights : hasDRS;
  function switchLook(value: boolean) {
    if (pair) resetStudyCamera();
    if (aligned && !value) useGarageExhibit.setState({ aligned: false });
    if (value === proposed) return;
    if (pair && !value) selectPose(window.innerWidth < 768 ? -0.58 : 0.72);
    useGarageStudio.setState({ proposed: value });
    repaintStudio();
  }

  return (
    <>
      <div className="garage-studio-row studio-compare" aria-label="View options" role="group">
        {choices[chapter].map((name, index) => (
          <button
            key={name}
            aria-pressed={proposed === Boolean(index)}
            onClick={() => switchLook(Boolean(index))}
          >
            {name}
          </button>
        ))}
      </div>
      {chapter === 'detail' ? (
        <div
          className="garage-studio-row studio-parts"
          aria-label="Mechanical details"
          role="group"
        >
          {detailCars.map((index, key) => (
            <button
              key={index}
              aria-pressed={id === index}
              onClick={() => {
                selectCar(index);
                repaintStudio();
              }}
            >
              {['RB16B', 'F1-75', 'Miata'][key]}
            </button>
          ))}
          <button
            className="studio-strong"
            disabled={!partReady || waiting}
            aria-pressed={partActive}
            onClick={() => {
              const c = useAppStore.getState();
              (popups ? c.toggleHeadlights : c.toggleDRS)();
              repaintStudio();
            }}
          >
            <ControlIcon name={popups ? 'headlights' : 'wing'} />
            {popups
              ? raised
                ? 'Lower lights'
                : 'Raise lights'
              : drsOpen
                ? 'Close DRS'
                : 'Open DRS'}
          </button>
        </div>
      ) : (
        <div className={viewer ? 'studio-lineup-controls' : 'garage-studio-row'}>
          {viewer ? (
            <StudioGlide waiting={waiting} />
          ) : (
            <span className="studio-scale">
              {porsche ? 'Matched wheelbases' : '4.36 m / ≈ 5.64 m'}
            </span>
          )}
          {proposed && (
            <button
              className="studio-lineup-alt"
              aria-pressed={guides}
              onClick={() => {
                useGarageStudio.setState({ guides: !guides });
                repaintStudio();
              }}
            >
              {aligned ? 'Front axle guide' : 'Axle guides'}
            </button>
          )}
        </div>
      )}
    </>
  );
}
