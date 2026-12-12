import { useEffect, useRef } from 'react';
import { depthGap, kamchatkaExample as event } from '../../data/kamchatkaExample';
import { useReducedMotion } from '../../hooks/reducedMotion';
import { clamp } from '../../math';
import { QuakePlot } from './QuakePlots';
import { ease, stepProgress, steps } from './quakeProjection';

const chapters = {
  receive: {
    label: 'Receive',
    title: ['Two agencies.', 'Two reports.'],
    text: `I poll USGS and listen for EMSC updates over a WebSocket. The reported origin times differ by just ${event.difference.seconds} seconds.`,
  },
  match: {
    label: 'Match',
    title: ['One likely', 'match.'],
    text: `Both agencies measured magnitude ${event.sources[0].magnitude}. Their epicenters are ${event.difference.kilometres} km apart, close enough to suggest the same quake.`,
  },
  retain: {
    label: 'Retain',
    title: ['Two depths.', 'Both kept.'],
    text: `The depth estimates differ by ${depthGap} km. I keep both readings on one event so you can check each agency’s estimate.`,
  },
};

const boundaries = [0, 0.29, 0.685, 1];

function followScroll(track: HTMLElement) {
  const stage = track.querySelector<HTMLElement>('.quake-stage')!;
  const controls = stage.querySelector<HTMLElement>('.quake-controls')!;
  const buttons = [...controls.querySelectorAll('button')];
  const lessons = [...stage.querySelectorAll<HTMLElement>('article')];
  const markers = lessons[2].querySelectorAll<SVGGElement>('.quake-point');
  const header = track.closest('.creative-case')!.querySelector('header')!;
  let last = -1;
  let pending = 0;
  let top = 0;
  let distance = 0;

  function restoreDepth() {
    stepProgress(1).points.forEach(({ x, y }, i) => {
      markers[i].setAttribute('transform', `translate(${x} ${y})`);
    });
  }

  function paint() {
    pending = 0;
    if (!distance) return;
    const progress = clamp((top - track.getBoundingClientRect().top) / distance, 0, 1);
    if (progress === last) return;
    last = progress;
    const frame = stepProgress(progress);
    for (const [i, lesson] of lessons.entries()) {
      const style = lesson.style;
      style.setProperty('--plot-alpha', String(1 - ease(Math.abs(i - frame.plot), 0.05, 0.565)));
      style.setProperty('--title-alpha', String(1 - ease(Math.abs(i - frame.headline), 0, 0.51)));
      style.setProperty('--title-shift', (i - frame.headline) * 0.76 + 'em');
      style.setProperty('--copy-alpha', String(1 - ease(Math.abs(i - frame.copy), 0, 0.51)));
      style.setProperty('--copy-shift', (i - frame.copy) * 1.35 + 'em');
      lesson.toggleAttribute('data-current', i === frame.active);
      const amount = (progress - boundaries[i]) / (boundaries[i + 1] - boundaries[i]);
      buttons[i].style.setProperty('--read', String(clamp(amount, 0, 1)));
      buttons[i].setAttribute('aria-current', i === frame.active ? 'step' : 'false');
    }
    lessons[0].style.setProperty(
      '--zoom',
      String(1 + 0.14 * ease(progress, 0, 0.2) + 0.68 * Math.min(1, frame.plot)),
    );
    markers.forEach((marker, i) => {
      const { x, y } = frame.points[i];
      marker.setAttribute('transform', `translate(${x} ${y})`);
    });
  }
  function scroll() {
    if (!pending && distance) pending = requestAnimationFrame(paint);
  }
  function layout() {
    top = header.offsetHeight;
    track.style.setProperty('--case-header', top + 'px');
    track.setAttribute('data-tracking', '');
    const room =
      stage.clientHeight - controls.offsetHeight - parseFloat(getComputedStyle(stage).rowGap) - 12;
    // A short window or zoomed text must never crop a pinned chapter.
    const fits = lessons.every((lesson) => lesson.offsetHeight <= room);
    track.toggleAttribute('data-tracking', fits);
    distance = fits ? track.offsetHeight - stage.offsetHeight : 0;
    last = -1;
    if (pending) cancelAnimationFrame(pending);
    paint();
    if (!fits) restoreDepth();
  }
  function goTo(event: MouseEvent) {
    const button = (event.target as Element).closest('button');
    if (!button || !distance) return;
    const chapter = buttons.indexOf(button);
    const target = [0, 0.5, 1][chapter];
    window.scrollBy({
      top: track.getBoundingClientRect().top - top + target * distance,
      behavior: 'smooth',
    });
  }

  controls.addEventListener('click', goTo);
  window.addEventListener('resize', layout);
  window.addEventListener('scroll', scroll, { passive: true });
  const observer = new ResizeObserver(layout);
  observer.observe(header);
  for (const lesson of lessons) observer.observe(lesson);
  layout();
  return () => {
    cancelAnimationFrame(pending);
    observer.disconnect();
    window.removeEventListener('resize', layout);
    window.removeEventListener('scroll', scroll);
    controls.removeEventListener('click', goTo);
    track.removeAttribute('data-tracking');
    restoreDepth();
  };
}

export function QuakeWalkthrough() {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  useEffect(() => {
    if (!reduced && ref.current && typeof ResizeObserver !== 'undefined') {
      return followScroll(ref.current);
    }
  }, [reduced]);

  return (
    <section className="quake-walk" ref={ref} aria-label="How I match earthquake reports">
      <div className="quake-stage">
        <div className="quake-lessons">
          {steps.map((step) => {
            const { title, text } = chapters[step];
            return (
              <article key={step} id={`quake-${step}`}>
                <div className="quake-narrative">
                  <span>Kamchatka &nbsp;/&nbsp; {event.date}</span>
                  <h2>
                    {title[0]} <span>{title[1]}</span>
                  </h2>
                  <p>{text}</p>
                </div>
                <QuakePlot step={step} />
              </article>
            );
          })}
        </div>
        <div className="quake-controls" role="group" aria-label="Jump to a matching step">
          {steps.map((step, i) => (
            <button key={step} type="button" aria-controls={`quake-${step}`}>
              <span aria-hidden="true">0{i + 1}</span>
              {chapters[step].label}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
