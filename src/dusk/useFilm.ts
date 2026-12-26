import { useEffect, useRef, useState } from 'react';

const cuts = [0, 2800, 4200, 6400, 7800, 9600, 12000];
const duration = cuts[cuts.length - 1];
const reduced = '(prefers-reduced-motion: reduce)';
type Status = 'Play' | 'Pause' | 'Replay' | 'Unavailable';
type Studio = Awaited<ReturnType<typeof import('./studio').studio>>;

function autoplay() {
  const device = navigator as Navigator & { connection?: { saveData?: boolean } };
  return !matchMedia(reduced).matches && !device.connection?.saveData;
}

export function useFilm() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [status, setStatus] = useState<Status>(() => (autoplay() ? 'Pause' : 'Play'));
  const toggle = useRef(() => {});
  useEffect(() => {
    const surface = canvas.current!;
    const stage = surface.parentElement!;
    const preference = matchMedia(reduced);
    let playing = autoplay();
    let visible = false;
    let disposed = false;
    let loading = false;
    let studio: Studio | undefined;
    let elapsed = 0;
    let last: number | undefined;
    let frame = 0;
    let shot = 0;
    let box = { phone: false, x: 0, y: 0, w: 0, h: 0 };

    function stop() {
      cancelAnimationFrame(frame);
      frame = 0;
      last = undefined;
    }
    function reset() {
      stop();
      playing = false;
      elapsed = 0;
      shot = 0;
      stage.dataset.shot = '0';
      surface.hidden = true;
    }
    function failed() {
      if (disposed) return;
      reset();
      setStatus('Unavailable');
      studio?.dispose();
      studio = undefined;
    }
    function paint() {
      if (!studio || !box.w || !box.h) return;
      while (elapsed >= cuts[shot + 1]) shot++;
      const progress = (elapsed - cuts[shot]) / (cuts[shot + 1] - cuts[shot]);
      try {
        studio.draw(shot, progress, [box], 0);
        if (stage.dataset.shot !== String(shot)) stage.dataset.shot = String(shot);
        surface.hidden = false;
      } catch {
        failed();
      }
    }
    function tick(now: number) {
      frame = 0;
      if (last !== undefined) elapsed += now - last;
      last = now;
      if (elapsed >= duration) {
        reset();
        setStatus('Replay');
        return;
      }
      paint();
      if (playing) frame = requestAnimationFrame(tick);
    }
    function resize() {
      const { clientWidth: w, clientHeight: h } = stage;
      if (!w || !h) return;
      const scale = Math.min(devicePixelRatio, 1.5, Math.sqrt(2100000 / (w * h)));
      box = { phone: w / h <= 0.8, x: 0, y: 0, w: Math.round(w * scale), h: Math.round(h * scale) };
      studio?.resize(box.w, box.h);
      if (!surface.hidden) paint();
    }
    async function sync() {
      if (disposed || !visible || document.hidden || !playing) {
        stop();
        return;
      }
      if (!studio) {
        if (loading) return;
        loading = true;
        try {
          const module = await import('./studio');
          if (disposed) return;
          const scene = await module.studio(surface);
          if (disposed) {
            scene.dispose();
            return;
          }
          studio = scene;
          resize();
          // Compile the first frame before starting the clock.
          if (playing && visible && !document.hidden) paint();
        } catch {
          failed();
          return;
        } finally {
          loading = false;
        }
      }
      if (visible && !document.hidden && playing && !frame) frame = requestAnimationFrame(tick);
    }
    toggle.current = () => {
      playing = !playing;
      setStatus(playing ? 'Pause' : 'Play');
      void sync();
    };
    function reduce() {
      if (preference.matches) {
        reset();
        setStatus('Play');
      }
    }
    const inView = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      void sync();
    });
    const size = new ResizeObserver(resize);
    inView.observe(stage);
    size.observe(stage);
    document.addEventListener('visibilitychange', sync);
    preference.addEventListener('change', reduce);
    surface.addEventListener('webglcontextlost', failed);
    return () => {
      disposed = true;
      stop();
      inView.disconnect();
      size.disconnect();
      document.removeEventListener('visibilitychange', sync);
      preference.removeEventListener('change', reduce);
      surface.removeEventListener('webglcontextlost', failed);
      studio?.dispose();
    };
  }, []);
  return { canvas, status, toggle: () => toggle.current() };
}
