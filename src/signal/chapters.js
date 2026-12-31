import { restoreVisit, returnPoint } from '../garagePage/visit';
import { section, reduced } from './opening.js';
const one = (s) => document.querySelector(s);
const nav = one('.siteNav');
let clearGarageReturn;
let run = 0,
  started = false,
  getStops;
function targets() {
  return getStops();
}
function position(key) {
  if (key === 'work' || key === 'move') return targets().first;
  if (key === 'iodine') return targets().end;
  if (key === 'contact') return document.documentElement.scrollHeight - innerHeight;
  const target = one('[data-key="' + key + '"]');
  return target
    ? scrollY + target.getBoundingClientRect().top - (key === 'experience' ? nav.offsetHeight : 0)
    : 0;
}
function stop() {
  if (run) {
    cancelAnimationFrame(run);
    run = 0;
  }
}
for (const kind of ['wheel', 'pointerdown', 'touchstart', 'keydown'])
  addEventListener(
    kind,
    (event) => {
      stop();
      started = true;
      if (clearGarageReturn && !event.altKey && !event.metaKey && !event.ctrlKey) {
        clearGarageReturn();
        clearGarageReturn = undefined;
      }
    },
    { passive: true },
  );
// Changing system motion adds or removes the camera travel above each chapter.
// Use the last painted positions, before the media query changed the layout.
let chapter, edge;
let still = reduced.matches;
function anchor(workTop, tail) {
  if (chapter === 'work') return workTop;
  return chapter === 'contact' ? tail.bottom : tail.top;
}
export function rememberChapter(key, workTop, tail) {
  // A resize or scroll may run after the CSS switch but before its change event.
  if (still !== reduced.matches) return;
  chapter = key;
  edge = anchor(workTop, tail);
  if (key === 'work' && workTop < 0) {
    const start = position('iodine');
    if (scrollY >= start - 1) {
      chapter = 'iodine';
      edge = Math.max(0, scrollY - start) / Math.max(1, position('experience') - start);
    }
  }
}
reduced.addEventListener('change', () => {
  stop();
  still = reduced.matches;
  if (!chapter || chapter === 'home') return;
  const { end } = targets();
  // The editor and its static version occupy different amounts of space.
  if (chapter === 'iodine') {
    scrollTo(0, end + edge * (position('experience') - end));
    return;
  }
  const next = anchor(one('.works').offsetTop - scrollY, one('.last').getBoundingClientRect());
  scrollTo(0, scrollY + next - edge);
});
function travel(reverse = false) {
  stop();
  const { end, first } = targets();
  const start = reverse ? end : first,
    finish = reverse ? first : end;
  if (reduced.matches) return scrollTo(0, finish);
  scrollTo(0, start);
  const duration = innerWidth <= 720 ? 2670 : 3050;
  let at = 0;

  function step(now) {
    if (!at) at = now;
    const t = Math.min(1, Math.max(0, (now - at - 340) / duration));
    // A short, gentle roll into the move, even speed across the match.
    const d = 0.148,
      u = Math.min(t, 1 - t),
      part = (u < d ? (u * u) / (2 * d) : u - d * 0.5) / (1 - d);
    const p = t < 0.5 ? part : 1 - part;
    scrollTo(0, start + (finish - start) * p);
    if (t < 1) run = requestAnimationFrame(step);
    else {
      run = 0;
    }
  }
  run = requestAnimationFrame(step);
}
export const playingMove = () => !!run;
function restoreGarage() {
  clearGarageReturn = restoreVisit(one('#inspect'), one('.garage'));
}
addEventListener('pageshow', (event) => {
  if (event.persisted) restoreGarage();
});
export function startFrom(stops, render) {
  getStops = stops;
  const start = () => {
    if (section) positionChapter();
    render();
  };
  // On a cold history return WebKit can crash forcing layout during module evaluation.
  // Position and render together on the first frame, before the hero can paint.
  if (returnPoint()) requestAnimationFrame(start);
  else start();
}
function positionChapter() {
  const go = () => {
    if (!started) scrollTo(0, position(section));
  };
  go();
  requestAnimationFrame(go);
  Promise.all([
    document.fonts.ready,
    new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))),
  ]).then(() => {
    if (started) return;
    go();
    if (section === 'garage') restoreGarage();
    if (section === 'move' && !reduced.matches) {
      const start = performance.now();
      function when() {
        if (started) return;
        if (
          (one('.sphere canvas').classList.contains('painted') &&
            performance.now() - start > 720) ||
          performance.now() - start > 2200
        )
          travel();
        else requestAnimationFrame(when);
      }
      requestAnimationFrame(when);
    }
  });
}
// Fragment-only navigation reuses this document and doesn't run startFrom again.
addEventListener('hashchange', () => {
  if (!getStops || location.pathname !== '/') return;
  const chapter = location.hash.slice(1);
  if (['work', 'experience', 'garage', 'contact'].includes(chapter)) {
    const section = one('[data-key="' + chapter + '"]');
    const rect = section.getBoundingClientRect();
    if (rect.bottom <= 0 || rect.top >= innerHeight) scrollTo(0, position(chapter));
  }
});
export function jump(which) {
  stop();
  const target = which === 'meanwhile' ? 'work' : 'iodine';
  const to = position(target),
    el = one('[data-story="' + which + '"]');
  scrollTo(0, to);
  requestAnimationFrame(() => requestAnimationFrame(() => el?.focus({ preventScroll: true })));
}
