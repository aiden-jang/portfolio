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
import './photo.css';

export function PhotoMode() {
  const active = usePhotoMode((s) => s.active),
    close = usePhotoMode((s) => s.close);
  const opener = usePhotoMode((s) => s.opener);
  const section = useAppStore((s) => s.sectionIndex),
    unavailable = useAppStore((s) => s.sceneUnavailable),
    loading = useAppStore((s) => s.isCarLoading),
    error = useAppStore((s) => s.carLoadError);
  const carIndex = useAppStore((s) => s.carIndex);
  const finish = useAppStore((s) => s.renderFinish);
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
        setNotice('Sharing is unavailable. Use Save image instead.');
    }
  };
  return (
    <section ref={region} className="photo-mode" role="region" aria-label="Photo mode">
      {preview && (
        <div className="photo-preview">
          <img src={preview} alt="Your showroom postcard" />
        </div>
      )}
      <button className="photo-exit" ref={exit} onClick={close} aria-label="Exit photo mode">
        <span aria-hidden="true">‹</span> Exit
      </button>
      <div className="photo-toolbar">
        {file ? (
          <div className="photo-review-actions">
            <button
              onClick={() => {
                setFile(null);
                setNotice('');
              }}
            >
              Retake
            </button>
            <button
              className="photo-save-image"
              ref={primaryAction}
              onClick={() => {
                downloadPhoto(file);
                setNotice('Image downloaded.');
              }}
            >
              Save image
            </button>
            {navigator.canShare?.({ files: [file] }) && (
              <button onClick={() => void share()}>Share image</button>
            )}
          </div>
        ) : (
          <div className="photo-capture-actions">
            <select
              aria-label="Camera view"
              defaultValue=""
              onChange={(event) =>
                useAppStore.getState().setCameraView(event.target.value as CameraView)
              }
            >
              <option value="" disabled>
                Camera view
              </option>
              {Object.entries(cameraViews({ renderFinish: finish, carIndex })).map(([id, view]) => (
                <option key={id} value={id}>
                  {view.label}
                </option>
              ))}
            </select>
            <button
              className="photo-shutter"
              ref={primaryAction}
              aria-label={busy ? 'Capturing…' : 'Capture photo'}
              aria-disabled={busy || undefined}
              title="Capture photo"
              onClick={() => void capture()}
            />
            <CarZoomControls />
          </div>
        )}
        <p role="status">
          {notice ||
            (file ? (
              'Your postcard is ready.'
            ) : busy ? (
              'Preparing your postcard…'
            ) : (
              <>
                <span className="photo-drag-hint">Drag to frame your shot.</span>
                <span className="photo-hold-hint">Hold the car, then drag to frame.</span>
              </>
            ))}
        </p>
      </div>
    </section>
  );
}
