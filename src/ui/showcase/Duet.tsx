import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { followWheel } from '../../hooks/wheelFollow';
import { easedProgress } from '../../hooks/useScrollStudy';
import { DrawingPad } from './playable/DrawingPad';
import type { PlantedFlower } from './playable/gardenFlowers';
import { createPaper } from './playable/portrait';
import { identity, measureFlight, roomCamera, type SheetGeometry } from './playable/sheetGeometry';
import { LeafHandoff } from './playable/LeafHandoff';
import './playable/fullscreen-drawing.css';
import './playable/studio-room.css';
import './playable/evening-exhibit.css';

const StudioRoom = lazy(() =>
  import('./playable/StudioRoom').then(({ Room }) => ({ default: Room })),
);

export function Duet({
  flower,
  backToGarden,
  drawTitle,
  drawLink,
  roomLink,
}: {
  flower: PlantedFlower | null;
  backToGarden: () => void;
  drawTitle: ReactNode;
  drawLink: ReactNode;
  roomLink: ReactNode;
}) {
  const lane = useRef<HTMLDivElement>(null),
    desk = useRef<HTMLDivElement>(null),
    room = useRef<HTMLDivElement>(null);
  const world = useRef<HTMLDivElement>(null),
    board = useRef<HTMLCanvasElement>(null),
    print = useRef<HTMLCanvasElement>(null);
  const stop = useRef<HTMLElement>(null),
    landing = useRef<number | null>(null);
  const focusAfter = useRef<'desk' | 'room' | null>(null);
  const schedule = useRef<() => void>(() => {});
  const [master] = useState(createPaper);
  const geometry = useRef<SheetGeometry>({ screen: identity, print: identity });
  const [marked, setMarked] = useState(false);
  const [state, setState] = useState<'desk' | 'flight' | 'room' | 'static'>('desk');
  const [warm, setWarm] = useState(
    ['#project-iguess', '#project-mrrp'].includes(location.hash) ||
      location.hash.startsWith('#sill/'),
  );
  const [reduced, setReduced] = useState(
    () => matchMedia('(prefers-reduced-motion: reduce)').matches,
  );

  const redraw = useCallback(() => {
    const canvas = print.current,
      ctx = canvas?.getContext('2d');
    if (ctx && canvas) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(master, 0, 0);
    }
    schedule.current();
    setMarked(master.dataset.marked === 'true');
  }, [master]);

  useEffect(() => {
    const el = lane.current;
    if (!el || warm) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setWarm(true);
          observer.disconnect();
        }
      },
      { rootMargin: '140% 0px' },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [warm]);

  useLayoutEffect(() => {
    const el = lane.current!,
      paper = board.current!,
      deskPin = desk.current!,
      roomPin = room.current!;
    const preference = matchMedia('(prefers-reduced-motion: reduce)');
    let inset = 0,
      distance = 0;
    let frame = 0,
      listening = false,
      lastState = '';
    const follow = followWheel(queue);
    let flight: ReturnType<typeof measureFlight> | undefined;
    let observed: HTMLCanvasElement | undefined;
    let lastPosition: number | undefined;
    function measure() {
      inset = parseFloat(getComputedStyle(deskPin).top) || 0;
      distance = stop.current!.offsetTop;
      invalidate();
    }
    function invalidate() {
      lastPosition = undefined;
      flight = undefined;
      queue();
    }
    function changeMode(next: typeof state) {
      if (next === lastState) return;
      lastState = next;
      el.dataset.mode = next;
      deskPin.inert = next === 'flight' || next === 'room';
      roomPin.inert = next === 'flight' || next === 'desk';
      setState(next);
      if (focusAfter.current === next) {
        const target = next === 'room' ? 'studio-room-title' : 'studio-desk-title';
        requestAnimationFrame(() =>
          document.getElementById(target)?.focus({ preventScroll: true }),
        );
        focusAfter.current = null;
      }
    }
    function paint() {
      frame = 0;
      const camera = world.current,
        art = print.current;

      if (preference.matches) {
        if (camera) camera.style.removeProperty('transform');
        flight = undefined;
        landing.current = null;
        changeMode('static');
        return;
      }
      const offset = inset - el.getBoundingClientRect().top;
      const position = follow.read(offset, offset > 0 && offset < distance);
      const raw = position / Math.max(1, distance);
      const t = Math.max(0, Math.min(1, (raw - 0.02) / 0.96));
      const ready = camera && art && art.parentElement?.dataset.positioned;
      // Leave settled layers untouched while keeping the late room mount responsive.
      if (lastPosition === t && (t === 0 || (t === 1 && lastState === 'room' && ready))) return;
      lastPosition = t;
      if (t > 0 && t < 1 && ready && !flight && art.offsetWidth && art.offsetHeight) {
        flight = measureFlight(paper, geometry.current, art, camera.parentElement!);
        if (observed !== art) {
          if (observed) resize.unobserve(observed);
          resize.observe(art);
          resize.observe(camera.parentElement!);
          observed = art;
        }
      }
      if (t === 0 || t === 1) flight = undefined;
      el.dataset.flight = t.toFixed(3);
      landing.current = t > 0 && t < 1 ? t : null;
      if (t <= 0 || (t >= 1 && ready)) {
        if (camera) camera.style.removeProperty('transform');
        el.style.setProperty('--room-mix', t <= 0 ? '0' : '1');
        el.style.setProperty('--tools-mix', t <= 0 ? '0' : '1');
        changeMode(t <= 0 ? 'desk' : 'room');
        return;
      }
      changeMode('flight');
      const mix = ready && flight ? easedProgress(t, 0, 0.148) : 0;
      deskPin.toggleAttribute('data-covered', mix === 1);
      if (!ready || !flight) {
        el.style.setProperty('--room-mix', '0');
        el.style.setProperty('--tools-mix', '0');
        return;
      }
      const view = roomCamera(flight.source, flight.wall, t);
      camera.style.transform = `matrix(${view.matrix.join(',')})`;
      flight.ray.style.setProperty('--ray-x', `${view.ray}px`);
      flight.ray.style.opacity = flight.shade.style.opacity = String(view.light);
      for (const [property, value] of [
        ['--room-mix', mix],
        ['--tools-mix', easedProgress(t, 0.77, 1)],
      ] as const) {
        if (el.style.getPropertyValue(property) !== String(value))
          el.style.setProperty(property, String(value));
      }
    }
    function queue() {
      if (!frame) frame = requestAnimationFrame(paint);
    }
    schedule.current = invalidate;
    const near = new IntersectionObserver(
      (entries) => {
        const active = entries.some((entry) => entry.isIntersecting);
        if (active !== listening) {
          listening = active;
          el.toggleAttribute('data-nearby', active);
          if (active) window.addEventListener('scroll', queue, { passive: true });
          else window.removeEventListener('scroll', queue);
        }
        queue();
      },
      { rootMargin: '110% 0px' },
    );
    near.observe(el);
    const resize = new ResizeObserver(measure);
    resize.observe(el);
    resize.observe(deskPin);
    resize.observe(roomPin);
    resize.observe(paper);
    const media = () => {
      setReduced(preference.matches);
      measure();
    };
    preference.addEventListener('change', media);
    measure();
    return () => {
      cancelAnimationFrame(frame);
      follow.dispose();
      near.disconnect();
      el.removeAttribute('data-nearby');
      resize.disconnect();
      window.removeEventListener('scroll', queue);
      preference.removeEventListener('change', media);
      schedule.current = () => {};
    };
  }, []);

  function go(target: 'desk' | 'room') {
    const id = target === 'desk' ? 'project-iguess' : 'project-mrrp';
    const anchor = document.getElementById(id);
    if (!anchor) return;
    if (location.hash !== '#' + id) history.pushState(null, '', '#' + id);
    if (reduced) {
      anchor.scrollIntoView({ block: 'start', behavior: 'instant' });
      document
        .getElementById(target === 'desk' ? 'studio-desk-title' : 'studio-room-title')
        ?.focus({ preventScroll: true });
    } else {
      focusAfter.current = target;
      anchor.scrollIntoView({ block: 'start', behavior: 'smooth' });
    }
  }

  return (
    <div ref={lane} className="studio-route" data-mode={state}>
      <article
        id="project-iguess"
        className="studio-desk-track"
        aria-labelledby="studio-desk-title"
      >
        <div ref={desk} className="studio-desk-pin">
          <DrawingPad
            master={master}
            board={board}
            warm={warm}
            geometry={geometry}
            active={state === 'desk' || state === 'static'}
            drawingChanged={redraw}
            title={drawTitle}
            link={drawLink}
            hang={() => go('room')}
          />
        </div>
      </article>
      <article
        ref={stop}
        id="project-mrrp"
        tabIndex={-1}
        className="studio-room-track"
        aria-label="Bean’s room in mrrp"
      >
        <div className="studio-room-run">
          <div ref={room} className="studio-room-pin">
            {warm && (
              <Suspense fallback={null}>
                <StudioRoom
                  flower={flower}
                  backToGarden={backToGarden}
                  active={state === 'room' || state === 'static'}
                  marked={marked}
                  master={master}
                  parts={{ world, print, landing }}
                  onReady={redraw}
                  reduced={reduced}
                  roomLink={roomLink}
                  returnToPad={() => go('desk')}
                />
              </Suspense>
            )}
          </div>
        </div>
      </article>
      <LeafHandoff lane={lane} board={board} geometry={geometry} />
    </div>
  );
}
