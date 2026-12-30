import { showPanel, useCollection } from '../garagePage/collection';
import { returnToCar } from '../garagePage/detail';
import { standaloneGarage } from '../garagePage/standalone';
import { useStudioOutput } from './useStudioOutput';
import { useBlueHour } from './lighting';
import { StudioTour } from './StudioTourPanel';
import { restoreStudioFocus, useStudioToolFocus } from './restoreStudioFocus';
import { useMatchedCar } from './matchedSwap';
import { stageStudioCut } from './studioCut';
import { GarageArrivalPoster } from './GarageArrivalPoster';
import { StudioLoading, StudioProgress } from './StudioLoading';
import { isMechanical } from '../garageExhibits/mechanical';
import { StudioChapters } from './StudioChapters';
import { exhibitNames, useGarageExhibit } from '../garageExhibits/state';
import { StudioPhotoControls } from './StudioPhotoControls';
import { StudioTools } from './StudioTools';
import { StudyControls, StudioInvitation } from '../garageStudy/StudyControls';
import { useGarageStudy } from '../garageStudy/state';
import { useCallback, useEffect, useRef, useState, type MouseEventHandler } from 'react';
import { CARS } from '../config';
import { useAppStore } from '../store';
import { StudioHeading } from './StudioHeading';
import { StudioCarPicker } from './StudioCarPicker';
import { useDialogFocus } from '../ui/useDialogFocus';
import { usePageScrollLock } from '../ui/usePageScrollLock';
import { useLineup } from '../lineup/state';
import { chapters, repaintStudio, useGarageStudio, type Chapter, type Study } from './state';
import { StudioPhotoReview } from './StudioPhotoReview';
import { StudioOrbit } from './StudioOrbit';
import { StudioViews } from './StudioViews';
import { StudioStudy } from './StudioStudy';
import { studioPrintDetails } from './printDetails';
import { StudioShotLink } from './StudioShotLink';
import './garage-studio.css';
import './compact-studio.css';
import './studio-viewer.css';
import '../ui/car-picker.css';
import PrivateBay from '../garagePage/PrivateBay';

export function GarageStudio() {
  const { chapter, proposed, photo, study, close, select, firstFrameShown } = useGarageStudio();
  const id = useAppStore((s) => s.carIndex);
  const loading = useAppStore((s) => s.isCarLoading);
  const error = useAppStore((s) => (s.sceneUnavailable ? '3D view unavailable.' : s.carLoadError));
  const swap = useMatchedCar(id, loading, error);
  const pairReady = useLineup((s) => s.status);
  const dialog = useRef<HTMLElement>(null);
  const exit = useRef<HTMLButtonElement>(null);
  const [pickerTrigger, setPickerTrigger] = useState<HTMLButtonElement | null>(null);
  const [dragging, setDragging] = useState(false);
  const { busy, image, link, notice, clearOutput, dismissLink, share, takePhoto, retake } =
    useStudioOutput(photo);
  const exhibit = useGarageExhibit((state) => state.exhibit);
  const louvers = useGarageExhibit((state) => state.louvers);
  const porsche = useGarageExhibit((state) => state.exhibit === 'porsche' && state.after);
  const pair = chapter === 'lineup';
  const waiting = pair
    ? pairReady !== 'ready'
    : !firstFrameShown || loading || !!error || (swap !== null && swap.incoming !== id);
  const viewer = exhibit === 'free' && !study && !photo && (chapter === 'walk' || pair);
  const privateView = standaloneGarage && !photo && !study;
  const progress = viewer && waiting && !swap && !error && (!pair || pairReady !== 'failed');
  const openPicker: MouseEventHandler<HTMLButtonElement> = (event) =>
    setPickerTrigger(event.currentTarget);
  usePageScrollLock(true);
  useDialogFocus(!pickerTrigger, dialog, exit);
  useStudioToolFocus(dialog, photo ? (image ? 'review' : 'photo') : study ? 'study' : null);
  const leaveTool = useCallback(() => {
    useGarageStudio.setState({ photo: null, study: null });
    useAppStore.setState({ renderFinish: null });
    clearOutput();
    repaintStudio();
  }, [clearOutput]);

  useEffect(() => {
    repaintStudio();
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key !== 'Escape' || document.querySelector('dialog[open]')) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      if (standaloneGarage && useCollection.getState().panel) return showPanel(null);
      if (standaloneGarage && dialog.current?.querySelector('.bay-share')) {
        clearOutput();
        dialog.current.querySelector<HTMLButtonElement>('.bay-share-trigger')?.focus();
        return;
      }
      const { photo, study } = useGarageStudio.getState();
      if (returnToCar()) return;
      leaveTool();
      if (!photo && !study) close();
    };
    const unsubscribe = useAppStore.subscribe((next, previous) => {
      if (
        (!next.sceneUnavailable || previous.sceneUnavailable) &&
        (!next.isContactVisible || previous.isContactVisible)
      )
        return;
      leaveTool();
      close();
    });
    window.addEventListener('keydown', onKey, true);
    return () => {
      window.removeEventListener('keydown', onKey, true);
      unsubscribe();
      repaintStudio();
      queueMicrotask(restoreStudioFocus);
    };
  }, [close, leaveTool, clearOutput]);

  function setStudy(pass: Study) {
    useGarageStudio.setState({ study: pass, photo: null });
    useAppStore.setState({ renderFinish: pass === 'clay' ? 'clay' : null });
    dismissLink();
    repaintStudio();
  }
  function selectChapter(next: Chapter) {
    leaveTool();
    if (next === 'lineup' && chapter !== next) {
      stageStudioCut(() => select(next, true), true);
      repaintStudio();
    } else select(next);
  }
  function exitStudio() {
    leaveTool();
    close();
  }
  const tools = {
    waiting,
    onChoose: openPicker,
    onPhoto: () => {
      dismissLink();
      useGarageStudy.setState({ playing: false });
      useGarageStudio.setState({
        photo: window.innerWidth < window.innerHeight ? 'portrait' : 'landscape',
      });
      repaintStudio();
    },
    onShare: () => void share(),
    onStudy: () => setStudy('finished'),
  };
  const views = <StudioChapters chapter={chapter} onSelect={selectChapter} />;
  const title = study
    ? 'Behind the render'
    : louvers
      ? 'Rear louvers'
      : exhibit === 'free'
        ? chapters[chapter]
        : exhibitNames[exhibit];
  const subtitle = pair
    ? exhibit === 'wings'
      ? 'Red Bull RB16B & Ferrari F1-75'
      : porsche
        ? '911 Turbo (930) & 911 RWB'
        : 'Ferrari F40 & Red Bull RB16B'
    : CARS[swap?.outgoing ?? id].name;
  return (
    <section
      ref={dialog}
      className={viewer ? 'garage-studio studio-viewer' : 'garage-studio'}
      aria-label="Garage Studio"
      aria-modal="true"
      role="dialog"
      data-private={privateView || undefined}
      data-bay-model={privateView ? id : undefined}
      data-blue-hour={(useBlueHour() && viewer && !pair && !privateView) || undefined}
      data-live-scene
      data-chapter={chapter}
      data-exhibit={exhibit}
      data-variant={proposed ? 'proposed' : 'current'}
      data-ready={!waiting}
      data-studio-tool={photo || study ? 'active' : undefined}
      data-dragging={dragging}
      data-photo-capture={photo && !image ? 'true' : undefined}
      data-photo-review={image ? 'true' : undefined}
    >
      {privateView && (
        <PrivateBay
          {...tools}
          id={swap && waiting ? swap.outgoing : id}
          initial={!firstFrameShown}
          title={viewer && !pair ? undefined : title}
          failed={!!error}
          dragging={dragging}
          exit={exit}
          onExit={exitStudio}
          notice={notice}
          link={link}
          dismiss={dismissLink}
        />
      )}
      {!privateView && !firstFrameShown && !pair && !swap && <GarageArrivalPoster car={id} />}
      {!image && (
        <StudioOrbit enabled={!waiting} returnEnabled={privateView && !link} onDrag={setDragging} />
      )}
      {!photo && !privateView && (
        <StudioHeading
          title={title}
          views={viewer && views}
          waiting={waiting}
          car={subtitle}
          incoming={swap && waiting && !error ? swap.incoming : undefined}
          leadWithCar={exhibit === 'free' && !study && !pair && chapter !== 'light'}
          exit={exit}
          onExit={exitStudio}
        />
      )}
      {photo && !image && (
        <StudioPhotoControls
          car={subtitle}
          photo={photo}
          chapter={chapter}
          busy={busy}
          waiting={waiting}
          notice={notice}
          onCapture={takePhoto}
          onDone={leaveTool}
          onExit={exitStudio}
        />
      )}
      {waiting && !progress && (!swap || error) && (
        <StudioLoading
          car={swap?.incoming ?? id}
          pair={pair}
          pairFailed={pairReady === 'failed' && pair}
          error={error}
          matched={swap !== null}
          outgoing={swap ? CARS[swap.outgoing].name : undefined}
          still={swap?.still}
        />
      )}
      {!photo && !study && !privateView && <StudyControls waiting={waiting} />}
      {!photo && !privateView && (
        <footer className="garage-studio-footer">
          <StudioTour waiting={waiting} />
          {progress && <StudioProgress car={id} pair={pair} />}
          {!study &&
            !waiting &&
            (louvers ? (
              <p className="studio-invitation">Drag sideways to look through the slats</p>
            ) : (
              <StudioInvitation dragging={dragging} />
            ))}
          <div className="garage-studio-dock" id="studio-full-dock">
            {!viewer && views}
            {!viewer && !study && !isMechanical(exhibit) && (pair || chapter === 'detail') && (
              <StudioViews chapter={chapter} waiting={waiting} />
            )}
            {study && <StudioStudy study={study} onSelect={setStudy} onDone={leaveTool} />}
            {!study && <StudioTools {...tools} pair={pair} viewer={viewer} />}
            {(notice || link) && (
              <div className="studio-share">
                {notice && (
                  <p className="studio-tool-note" role="status">
                    {notice}
                  </p>
                )}
                {link && !study && <StudioShotLink value={link} onClose={dismissLink} />}
              </div>
            )}
          </div>
        </footer>
      )}
      {photo && image && (
        <StudioPhotoReview
          image={image}
          shape={photo}
          name={pair ? 'lineup' : CARS[id].file.replace('.glb', '')}
          print={studioPrintDetails(id, chapter, subtitle)}
          onShape={(shape) => useGarageStudio.setState({ photo: shape })}
          onRetake={retake}
          onDone={leaveTool}
        />
      )}
      {pickerTrigger && (
        <StudioCarPicker
          matched={chapter === 'walk' && exhibit === 'free'}
          onClose={() => setPickerTrigger(null)}
          returnFocus={pickerTrigger}
        />
      )}
    </section>
  );
}
