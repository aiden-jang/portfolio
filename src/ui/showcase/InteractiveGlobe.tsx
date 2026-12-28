import { useGlobeCardPosition } from './useGlobeCardPosition';
import { GlobeIcon, GlobeControls, GlobeScreenshotButton } from './GlobeControls';
import { GlobeEventCard, type GlobeEvidence } from './GlobeEventCard';
import { useCallback, useEffect, useImperativeHandle, useRef, useState, type Ref } from 'react';
import { ScreenshotViewer } from '../ScreenshotViewer';
import { GlobeArtwork, GlobeCaption } from './GlobeArtwork';
import { previewLink } from '../previewLinks';
import { setQuakeManual, syncQuakeCamera } from './quakeProgress';
import { loadGlobeAssets } from './globe/loadAssets';
import { useGlobeVisibility } from './globe/useGlobeVisibility';
import { waitForGlobeRest } from './globe/waitForGlobeRest';
import { saveData } from '../../hooks/saveData';
import { prefersReducedMotion } from '../../hooks/reducedMotion';
import type { EvidenceFrame } from '../creative/evidenceNavigation';

type Engine = ReturnType<(typeof import('./globe-engine'))['createOrbitGlobe']>;
type GlobeProps = {
  frameRef?: Ref<{ capture: () => EvidenceFrame | undefined }>;
  image: string;
  caption: string;
  journey?: boolean;
  inspecting?: boolean;
  evidence?: GlobeEvidence;
  onCompare?: (trigger: HTMLButtonElement) => void;
};

export function InteractiveGlobe({
  image,
  caption,
  onCompare,
  journey,
  inspecting = false,
  evidence,
  frameRef,
}: GlobeProps) {
  const figure = useRef<HTMLElement>(null),
    canvas = useRef<HTMLCanvasElement>(null),
    launch = useRef<HTMLButtonElement>(null),
    inspect = useRef<HTMLButtonElement>(null);
  const handle = useRef<Engine | null>(null);
  const { visible, onScreen } = useGlobeVisibility(figure, handle, journey);
  const mayAutoStart = useRef(true),
    requestedFocus = useRef(false);
  const capture = useCallback(() => handle.current?.capture(), []);
  useImperativeHandle(frameRef, () => ({ capture }), [capture]);
  const [mode, setMode] = useState<'auto' | 'manual' | null>(null),
    [phase, setPhase] = useState<'idle' | 'loading' | 'ready' | 'error'>('idle');
  const [reduced, setReduced] = useState(
    () => matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  const [rotating, setRotating] = useState(false);
  const [selected, setSelected] = useState<import('./globe-engine').PickedEvent | null>(null);
  const show = useRef<HTMLButtonElement>(null);
  const [posterReady, setPosterReady] = useState(false);
  const [posterUnavailable, setPosterUnavailable] = useState(false);
  const onPosterReady = useCallback(() => setPosterReady(true), []);
  const onPosterUnavailable = useCallback(() => setPosterUnavailable(true), []);
  const [screenshotUnavailable, setScreenshotUnavailable] = useState(false);
  const [viewer, setViewer] = useState(false),
    [captured, setCaptured] = useState('');
  const exitRef = useRef<() => void>(() => {});
  exitRef.current = () => {
    setQuakeManual(figure.current, false);
    setMode(null);
    setRotating(false);
    setSelected(null);
    setPhase('idle');
    requestAnimationFrame(() => launch.current?.focus({ preventScroll: true }));
  };
  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => {
      setReduced(media.matches);
      if (media.matches) handle.current?.setRotating(false);
    };
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);
  useEffect(() => {
    if (
      !mode &&
      mayAutoStart.current &&
      onScreen &&
      !reduced &&
      !saveData() &&
      !document.hidden &&
      (posterReady || posterUnavailable)
    ) {
      mayAutoStart.current = false;
      setMode('auto');
    }
  }, [mode, onScreen, posterReady, posterUnavailable, reduced]);
  useEffect(() => {
    if (!mode || !canvas.current) return;
    const target = canvas.current;
    let disposed = false;
    const abort = new AbortController();
    const stage = journey && mode === 'auto' ? target.closest<HTMLElement>('#sec-work') : null;
    const defer = () => {
      mayAutoStart.current = true;
      setPhase('idle');
      setMode(null);
    };
    setPhase('loading');
    const failed = () => {
      if (!disposed) {
        const restoreFocus =
          requestedFocus.current || !!figure.current?.contains(document.activeElement);
        requestedFocus.current = false;
        setPhase('error');
        setQuakeManual(figure.current, false);
        setMode(null);
        setRotating(false);
        if (restoreFocus)
          requestAnimationFrame(() => launch.current?.focus({ preventScroll: true }));
      }
    };
    const waitForArrival = () => !stage || waitForGlobeRest(stage, abort.signal);
    const prepare = async () => {
      if (!(await waitForArrival()) || disposed) return;
      const startY = scrollY;
      const stillHere = () =>
        visible.current && !document.hidden && !prefersReducedMotion() && scrollY === startY;
      const { engine, geography, aurora, snapshot, layers, release } = await loadGlobeAssets(
        abort.signal,
      );
      const canRender = !stage || stillHere() || (await waitForArrival());
      if (disposed || !canRender) {
        release();
        return;
      }
      try {
        handle.current = engine.createOrbitGlobe(target, snapshot, geography, aurora, {
          layers,
          autoRotate: mode === 'auto',
          prepare: stage ? () => stillHere() || waitForArrival() : undefined,
          onManual: journey ? () => setQuakeManual(target, true) : undefined,
          onRotation: setRotating,
          paused: () =>
            !visible.current ||
            (!!journey && document.documentElement.hasAttribute('data-before-globe-cut')) ||
            document.hidden ||
            !!document.querySelector(
              'dialog[open], [role="dialog"][aria-modal="true"]:not([aria-hidden="true"])',
            ),
          failed,
          select: setSelected,
          exit: () => exitRef.current(),
        });
      } catch (error) {
        release();
        throw error;
      }
      const painted = await handle.current.firstFrame;
      if (!painted || disposed) return;
      if (journey) syncQuakeCamera(target);
      const date = new Date(snapshot.metadata.generated);
      setCaptured(date.toLocaleDateString('en-US', { dateStyle: 'medium', timeZone: 'UTC' }));
      setPhase('ready');
      return true;
    };
    void prepare().then(
      (painted) => {
        if (!disposed && !painted) defer();
      },
      (error) => {
        if (error?.name !== 'AbortError') failed();
      },
    );
    return () => {
      disposed = true;
      abort.abort();
      handle.current?.dispose();
      handle.current = null;
    };
  }, [mode, journey, visible]);
  const ready = !!mode && phase === 'ready';
  useEffect(() => {
    if (ready && inspecting) return handle.current?.inspectFeatured();
  }, [ready, inspecting]);
  useGlobeCardPosition(figure, ready && !!selected);
  useEffect(() => {
    if (ready && !inspecting && requestedFocus.current) {
      requestedFocus.current = false;
      canvas.current?.focus({ preventScroll: true });
    }
  }, [ready, inspecting]);
  return (
    <>
      <figure
        ref={figure}
        className="orbit-feature"
        data-globe-phase={phase}
        data-has-event={ready && !!selected}
      >
        <div className="orbit-preview">
          <GlobeArtwork
            image={image}
            fallback={posterUnavailable}
            canvas={canvas}
            started={!!mode}
            loading={phase === 'loading'}
            ready={ready && !inspecting}
            journey={journey}
            onPosterReady={onPosterReady}
            onPosterUnavailable={onPosterUnavailable}
            onScreenshotUnavailable={() => setScreenshotUnavailable(true)}
          />
          <div className="orbit-actions" hidden={inspecting}>
            {!ready && (
              <button
                ref={launch}
                type="button"
                className="orbit-launch"
                disabled={mode === 'manual' && phase === 'loading'}
                onClick={() => {
                  mayAutoStart.current = false;
                  requestedFocus.current = true;
                  if (journey) setQuakeManual(figure.current, true);
                  setMode('manual');
                }}
              >
                {journey && <GlobeIcon />}
                {mode === 'manual' && phase === 'loading'
                  ? 'Preparing globe…'
                  : phase === 'error'
                    ? 'Retry globe'
                    : 'Explore globe'}
              </button>
            )}
            {ready && (
              <GlobeControls
                reduced={reduced}
                rotating={rotating}
                showRef={show}
                onRotate={() => {
                  handle.current?.startRotation();
                  canvas.current?.focus({ preventScroll: true });
                }}
                eventSelected={!!selected}
                onShow={() => handle.current?.[selected ? 'showEvent' : 'showFeatured']()}
                onReset={() => handle.current?.reset()}
                onDone={() => exitRef.current()}
              />
            )}
            <GlobeScreenshotButton
              buttonRef={inspect}
              unavailable={screenshotUnavailable}
              onInspect={() => setViewer(true)}
            />
          </div>
          {ready && selected && !inspecting && (
            <GlobeEventCard
              event={selected}
              evidence={
                selected.id === 'usd0015edq' && evidence
                  ? {
                      ...evidence,
                      openEvidence: (event, id) =>
                        evidence.openEvidence?.(event, id, capture) ?? false,
                    }
                  : undefined
              }
              onCompare={selected.id === 'usd0015edq' ? onCompare : undefined}
              onClose={() => {
                handle.current?.clearSelection();
                show.current?.focus({ preventScroll: true });
              }}
            />
          )}
        </div>
        <GlobeCaption phase={phase} captured={captured} />
      </figure>
      {viewer && (
        <ScreenshotViewer
          image={image}
          name="meanwhile."
          caption={caption}
          returnFocus={inspect.current}
          onClose={() => setViewer(false)}
          viewLink={previewLink(location.href, 'meanwhile', 0)}
        />
      )}
    </>
  );
}
