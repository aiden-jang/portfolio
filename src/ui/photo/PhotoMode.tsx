import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { CARS } from '../../config';
import { LIGHTING_LABELS } from '../../lighting';
import { paintFinish } from '../../paint';
import { useAppStore } from '../../store';
import { cameraViews, type CameraView } from '../../three/cameraViews';
import { CarZoomControls } from '../CarZoomControls';
import { usePageScrollLock } from '../usePageScrollLock';
import { useDialogFocus } from '../useDialogFocus';
import { SCENE_ACTIVITY_EVENT } from '../../three/useSceneActivity';
import { usePhotoMode } from './state';
import { captureScene } from './capture';
import { downloadPhoto, makePostcard } from './postcard';
import { PhotoIcon, PhotoShutter } from './PhotoControls';
import './photo.css';

function CameraSelect() {
  const [view, setView] = useState<CameraView | ''>('');
  const carIndex = useAppStore((state) => state.carIndex);
  const renderFinish = useAppStore((state) => state.renderFinish);
  const views = cameraViews({ renderFinish, carIndex });
  return (
    <div className="photo-camera">
      <PhotoIcon name="view" />
      <span aria-hidden="true">{view ? views[view]?.label : 'Camera view'}</span>
      <PhotoIcon name="down" />
      <select
        aria-label="Camera view"
        value={view}
        onChange={(event) => {
          const next = event.target.value as CameraView;
          useAppStore.getState().setCameraView(next);
          setView(next);
        }}
      >
        <option value="" disabled>
          Camera view
        </option>
        {Object.entries(views).map(([id, preset]) => (
          <option key={id} value={id}>
            {preset.label}
          </option>
        ))}
      </select>
    </div>
  );
}

export function PhotoMode() {
  const active = usePhotoMode((s) => s.active),
    close = usePhotoMode((s) => s.close);
  const opener = usePhotoMode((s) => s.opener);
  const section = useAppStore((s) => s.sectionIndex),
    unavailable = useAppStore((s) => s.sceneUnavailable),
    loading = useAppStore((s) => s.isCarLoading),
    error = useAppStore((s) => s.carLoadError);
  const carIndex = useAppStore((s) => s.carIndex);
  const [file, setFile] = useState<File | null>(null),
    [preview, setPreview] = useState(''),
    [busy, setBusy] = useState(false),
    [notice, setNotice] = useState('');
  const region = useRef<HTMLElement>(null),
    exit = useRef<HTMLButtonElement>(null),
    generation = useRef({ version: 0 });
  const chromeTimer = useRef(0);
  const primaryAction = useRef<HTMLButtonElement>(null);
  const wasReviewing = useRef(false);
  useLayoutEffect(() => {
    if (active && Boolean(file) !== wasReviewing.current)
      primaryAction.current?.focus({ preventScroll: true });
    wasReviewing.current = Boolean(file);
  }, [active, file]);
  usePageScrollLock(active);
  useDialogFocus(active, region, exit);
  useEffect(() => {
    if (section !== 0 || unavailable || loading || error) close();
  }, [section, unavailable, loading, error, close]);
  useEffect(() => {
    if (!active) return;
    const session = generation.current;
    document.body.dataset.photoMode = 'true';
    window.clearTimeout(chromeTimer.current);
    delete document.body.dataset.garageReturning;
    window.dispatchEvent(new Event(SCENE_ACTIVITY_EVENT));
    const key = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopImmediatePropagation();
        close();
      } else if (event.key !== 'Tab') event.stopPropagation();
    };
    window.addEventListener('keydown', key, true);
    return () => {
      delete document.body.dataset.photoMode;
      document.body.dataset.garageReturning = '';
      chromeTimer.current = window.setTimeout(() => {
        delete document.body.dataset.garageReturning;
      }, 175);
      window.removeEventListener('keydown', key, true);
      session.version++;
      setFile(null);
      setBusy(false);
      setNotice('');
      queueMicrotask(() => {
        const target = opener?.getClientRects().length
          ? opener
          : Array.from(document.querySelectorAll<HTMLButtonElement>('.all-controls-trigger')).find(
              (button) => button.getClientRects().length,
            );
        target?.focus({ preventScroll: true });
      });
    };
  }, [active, close, opener]);
  useEffect(
    () => () => {
      window.clearTimeout(chromeTimer.current);
      delete document.body.dataset.garageReturning;
    },
    [],
  );
  useEffect(() => {
    if (!file) {
      setPreview('');
      return;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);
  if (!active) return null;
  const capture = async () => {
    if (busy) return;
    const version = ++generation.current.version;
    setBusy(true);
    setNotice('');
    const state = useAppStore.getState(),
      car = CARS[state.carIndex];
    try {
      const image = await captureScene();
      const result = await makePostcard(
        image,
        car.name,
        `${paintFinish(car, state.activeBodyColor).name} · ${LIGHTING_LABELS[state.themeName]}`,
      );
      if (version === generation.current.version) setFile(result);
    } catch (e) {
      if (version === generation.current.version)
        setNotice(e instanceof Error ? e.message : 'Capture failed. Try again.');
    } finally {
      if (version === generation.current.version) setBusy(false);
    }
  };
  const share = async () => {
    if (!file) return;
    const version = generation.current.version;
    try {
      await navigator.share({ files: [file], title: 'My showroom' });
      if (version === generation.current.version) setNotice('Photo shared.');
    } catch (e) {
      if (
        version === generation.current.version &&
        !(e instanceof Error && e.name === 'AbortError')
      )
        setNotice('Sharing is unavailable. Use Save photo instead.');
    }
  };
  return (
    <section
      ref={region}
      className="photo-mode"
      role="region"
      aria-label="Photo mode"
      data-review={file ? true : undefined}
    >
      {file ? (
        <>
          <header>
            <button
              onClick={() => {
                generation.current.version++;
                setFile(null);
                setNotice('');
              }}
            >
              <PhotoIcon name="back" /> Retake
            </button>
            <h2>Photo preview</h2>
            <button onClick={close}>Done</button>
          </header>
          <figure className="photo-preview" onPointerDown={(event) => event.stopPropagation()}>
            {preview && <img src={preview} alt="Your showroom postcard" />}
          </figure>
          <footer>
            <div className="photo-review-actions">
              <button
                className="photo-save"
                ref={primaryAction}
                onClick={() => {
                  downloadPhoto(file);
                  setNotice('Image downloaded.');
                }}
              >
                <PhotoIcon name="save" /> Save photo
              </button>
              {navigator.canShare?.({ files: [file] }) && (
                <button aria-label="Share photo" title="Share photo" onClick={() => void share()}>
                  <PhotoIcon name="share" />
                </button>
              )}
            </div>
            <p role="status" className={notice ? undefined : 'sr-only'}>
              {notice || 'Your postcard is ready.'}
            </p>
          </footer>
        </>
      ) : (
        <>
          <header>
            <button ref={exit} onClick={close} aria-label="Exit photo mode">
              <PhotoIcon name="back" /> Exit
            </button>
            <h2>{CARS[carIndex].name}</h2>
          </header>
          <div className="photo-toolbar">
            <p role="status">
              {notice ||
                (busy ? (
                  'Preparing your postcard…'
                ) : (
                  <>
                    <span className="photo-drag-hint">Drag to frame your shot.</span>
                    <span className="photo-hold-hint">Hold the car, then drag to frame.</span>
                  </>
                ))}
            </p>
            <div className="photo-capture-actions">
              <CameraSelect />
              <PhotoShutter
                ref={primaryAction}
                aria-label={busy ? 'Capturing…' : 'Capture photo'}
                aria-disabled={busy || undefined}
                title="Capture photo"
                onClick={() => void capture()}
              />
              <CarZoomControls />
            </div>
          </div>
        </>
      )}
    </section>
  );
}
