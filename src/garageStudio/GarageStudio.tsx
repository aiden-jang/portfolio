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
import { exhibitLink } from '../garageExhibits/select';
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
import { copyText } from '../browserSharing';
import { useLineup } from '../lineup/state';
import {
  chapters,
  repaintStudio,
  shotUrl,
  useGarageStudio,
  type Chapter,
  type Study,
} from './state';
import { captureScene } from '../ui/photo/capture';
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
  const shareVersion = useRef(0);
  const [notice, setNotice] = useState('');
  const captureVersion = useRef(0);
  const [busy, setBusy] = useState(false);
  const [image, setImage] = useState<{ src: string; frame: Blob } | null>(null);
  const [link, setLink] = useState('');
  const exhibit = useGarageExhibit((state) => state.exhibit);
  const louvers = useGarageExhibit((state) => state.louvers);
  const porsche = useGarageExhibit((state) => state.exhibit === 'porsche' && state.after);
  const pair = chapter === 'lineup';
  const waiting = pair
    ? pairReady !== 'ready'
    : !firstFrameShown || loading || !!error || (swap !== null && swap.incoming !== id);
  const viewer = exhibit === 'free' && !study && !photo && (chapter === 'walk' || pair);
  const progress = viewer && waiting && !swap && !error && (!pair || pairReady !== 'failed');
  const openPicker: MouseEventHandler<HTMLButtonElement> = (event) =>
    setPickerTrigger(event.currentTarget);
  usePageScrollLock(true);
  useDialogFocus(!pickerTrigger, dialog, exit);
  useStudioToolFocus(dialog, photo ? (image ? 'review' : 'photo') : study ? 'study' : null);
  const leaveTool = useCallback(() => {
    useGarageStudio.setState({ photo: null, study: null });
    useAppStore.setState({ renderFinish: null });
    captureVersion.current++;
    setBusy(false);
    setImage(null);
    dismissLink();
    repaintStudio();
  }, []);

  useEffect(() => {
    repaintStudio();
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key !== 'Escape' || document.querySelector('dialog[open]')) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      const { photo, study } = useGarageStudio.getState();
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
  }, [close, leaveTool]);
  useEffect(() => (image ? () => URL.revokeObjectURL(image.src) : undefined), [image]);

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
  function dismissLink() {
    shareVersion.current++;
    setLink('');
    setNotice('');
  }
  async function share() {
    const url = exhibitLink(shotUrl());
    const version = ++shareVersion.current;
    setLink(url);
    const result = await copyText(url);
    if (version === shareVersion.current)
      setNotice(result === 'copied' ? 'Shot link copied.' : 'Your shot link is ready to copy.');
  }
  async function takePhoto() {
    if (!photo || busy) return;
    const version = ++captureVersion.current;
    setBusy(true);
    setNotice('');
    try {
      const frame = await captureScene();
      if (version !== captureVersion.current) return;
      setImage({ src: URL.createObjectURL(frame), frame });
    } catch {
      if (version === captureVersion.current) setNotice('Photo could not be captured. Try again.');
    } finally {
      if (version === captureVersion.current) setBusy(false);
    }
  }
  function exitStudio() {
    leaveTool();
    close();
  }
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
      data-blue-hour={(useBlueHour() && viewer && !pair) || undefined}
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
      {!firstFrameShown && !pair && !swap && <GarageArrivalPoster car={id} />}
      {!image && <StudioOrbit enabled={!waiting} onDrag={setDragging} />}
      {!photo && (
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
      {!photo && !study && <StudyControls waiting={waiting} />}
      {!photo && (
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
            {!study && (
              <StudioTools
                waiting={waiting}
                pair={pair}
                viewer={viewer}
                onChoose={openPicker}
                onPhoto={() => {
                  dismissLink();
                  useGarageStudy.setState({ playing: false });
                  useGarageStudio.setState({
                    photo: window.innerWidth < window.innerHeight ? 'portrait' : 'landscape',
                  });
                  repaintStudio();
                }}
                onShare={() => void share()}
                onStudy={() => setStudy('finished')}
              />
            )}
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
          onRetake={() => setImage(null)}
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
