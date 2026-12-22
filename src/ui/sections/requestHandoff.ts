import { easedProgress as ease } from '../../hooks/useScrollStudy';
import { followWheel } from '../../hooks/wheelFollow';
import { lerp } from '../../math';
import { printHeight } from './requestPrint';
import { paintRequestRing } from './requestRing';
import './request-ring.css';

export function connectRequestHandoff(canvas: HTMLCanvasElement) {
  const section = canvas.closest<HTMLElement>('#sec-experience');
  const lane = canvas.closest<HTMLElement>('#batching-study');
  const opening = section?.querySelector<HTMLElement>('.experience-opening');
  const work = document.querySelector<HTMLElement>('#sec-work');
  const feature = work?.querySelector<HTMLElement>('.earthquake-feature');
  const globe = feature?.querySelector<HTMLElement>('.preview-thumbnail');
  if (!section || !lane || !opening || !work || !feature || !globe) return () => {};

  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  const layer = document.createElement('canvas');
  layer.className = 'request-ring';
  layer.setAttribute('aria-hidden', 'true');
  const ink = layer.getContext('2d');
  if (!ink) return () => {};

  let frame = 0;
  let nearby = false;
  const follow = followWheel(() => schedule());
  const alignSheet = () => {
    const offset = opening.getBoundingClientRect().height + lane.clientTop;
    section.style.setProperty('--ring-sheet-offset', offset + 'px');
  };
  const clear = () => {
    if (!layer.isConnected) return;
    layer.remove();
    layer.width = 0;
    delete work.dataset.ringExit;
    work.removeAttribute('data-globe-covered');
    delete section.dataset.ringEntry;
    for (const key of ['sky', 'copy', 'art', 'controls'])
      work.style.removeProperty('--ring-' + key);
    for (const key of ['sheet-offset', 'arrival', 'print', 'links', 'history', 'summary'])
      section.style.removeProperty('--ring-' + key);
  };
  const paint = () => {
    frame = 0;
    if (!nearby || preference.matches || innerHeight < 500) return clear();
    const top = section.getBoundingClientRect().top;
    if (top <= 0 || top > innerHeight + 96) return clear();
    const end = parseFloat(getComputedStyle(section).scrollMarginTop) || 0;
    const stage = feature.getBoundingClientRect();
    const start = stage.height + parseFloat(getComputedStyle(feature).top);
    // Measure the original section boundaries so the effect neither extends the
    // scroll nor feeds translated coordinates back into the next frame.
    if (!(top > end + 1 && top < start - 1) || getComputedStyle(feature).position !== 'sticky')
      return clear();
    if (
      section.closest('[inert]') ||
      work.querySelector(
        '[data-quake-manual],[data-report-open],[data-has-event="true"], :is(a,button,canvas):focus-visible',
      ) ||
      section.querySelector(':focus-visible')
    )
      return clear();

    const t = follow.read(start - top, layer.isConnected) / (start - end);
    const arrival = ease(t, 0.15, 0.37);
    const finish = ease(t, 0.855, 0.95);
    const approach = ease(t, 0.22, 0.68);
    const compact = innerWidth < 768;
    const graphic = canvas.getBoundingClientRect();
    const art = globe.getBoundingClientRect();
    const height = printHeight(graphic.width, graphic.height);
    const print = {
      left: graphic.left,
      top: graphic.top - opening.getBoundingClientRect().top + end + (graphic.height - height) / 2,
      width: graphic.width,
      height,
    };
    const x = art.left + art.width / 2;
    const y = art.top - stage.top + start - stage.height + art.height / 2;
    const radius = art.height * 0.41;
    if (!radius || !height) return clear();
    const circle = {
      x: lerp(x, print.left + print.width / 2, approach),
      y: lerp(y, print.top + height / 2, approach),
      radius: lerp(radius, height * 0.4, approach),
    };

    const ratio = Math.min(devicePixelRatio || 1, 2);
    const width = Math.round(innerWidth * ratio);
    const rows = Math.round(innerHeight * ratio);
    if (layer.width !== width || layer.height !== rows) {
      layer.width = width;
      layer.height = rows;
    }
    ink.setTransform(ratio, 0, 0, ratio, 0, 0);
    ink.clearRect(0, 0, innerWidth, innerHeight);
    if (finish < 1) paintRequestRing(ink, circle, print, t, compact);
    layer.style.opacity = String(1 - finish);
    if (!layer.isConnected) {
      alignSheet();
      document.body.append(layer);
      work.dataset.ringExit = '';
      section.dataset.ringEntry = '';
    }
    const sky = 1 - ease(t, 0.34, 0.58);
    work.style.setProperty('--ring-sky', String(sky));
    work.toggleAttribute('data-globe-covered', sky === 0);
    work.style.setProperty('--ring-copy', String(1 - ease(t, 0.06, 0.25)));
    work.style.setProperty('--ring-controls', t < 0.25 ? 'visible' : 'hidden');
    work.style.setProperty(
      '--ring-art',
      `translate(${circle.x - x}px,${circle.y - y}px) scale(${circle.radius / radius})`,
    );
    section.style.setProperty('--ring-arrival', String(arrival));
    section.style.setProperty('--ring-links', arrival ? 'auto' : 'none');
    section.style.setProperty('--ring-print', String(finish));
    const history = innerWidth <= 1000 ? ease(t, 0.455, 0.56) : ease(t, 0.39, 0.45);
    section.style.setProperty('--ring-history', String(history));
    section.style.setProperty('--ring-summary', String(ease(t, 0.6, 0.71)));
  };
  const schedule = () => {
    if (!frame && nearby) frame = requestAnimationFrame(paint);
  };
  const focus = (event: FocusEvent) => {
    const target = event.target;
    if (
      layer.isConnected &&
      target instanceof HTMLElement &&
      target.matches('.experience-case:focus-visible')
    ) {
      // Releasing the pinned sheet moves this link below its apparent tab stop.
      clear();
      target.scrollIntoView({ block: 'nearest', behavior: 'instant' });
    } else schedule();
  };
  const observer = new IntersectionObserver(
    ([entry]) => {
      nearby = entry.isIntersecting;
      if (nearby) schedule();
      else clear();
    },
    { rootMargin: '150px 0px' },
  );
  observer.observe(work);
  const resize = new ResizeObserver(() => {
    if (layer.isConnected) alignSheet();
    schedule();
  });
  resize.observe(canvas);
  resize.observe(opening);
  resize.observe(globe);
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
  document.addEventListener('focusin', focus);
  preference.addEventListener('change', schedule);
  return () => {
    cancelAnimationFrame(frame);
    follow.dispose();
    observer.disconnect();
    resize.disconnect();
    window.removeEventListener('scroll', schedule);
    window.removeEventListener('resize', schedule);
    document.removeEventListener('focusin', focus);
    preference.removeEventListener('change', schedule);
    clear();
  };
}
