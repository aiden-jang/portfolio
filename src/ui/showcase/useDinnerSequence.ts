import { useLayoutEffect, useRef, useState, type RefObject } from 'react';
import { clamp } from '../../math';

type DinnerMoment = 'vote' | 'picked' | 'bill' | 'split' | 'entry' | 'favorite';
type DinnerAction = 'pick' | 'split' | 'favorite';
type Guide = {
  action: 'pick' | 'split';
  fromY: number;
  lastY: number;
  start: number;
  keyboard: boolean;
};

function linkedMoment(): DinnerMoment {
  if (location.hash === '#project-owewell') return 'bill';
  if (location.hash === '#project-worth') return 'entry';
  return 'vote';
}

function ramp(value: number, from: number, to: number) {
  const t = clamp((value - from) / (to - from), 0, 1);
  return t * t * (3 - 2 * t);
}

export function useDinnerSequence(
  track: RefObject<HTMLElement>,
  stage: RefObject<HTMLDivElement>,
  rememberVisit = false,
) {
  const [moment, setMoment] = useState<DinnerMoment>(linkedMoment);
  const [paid, setPaid] = useState(false);
  const apply = useRef<(action: DinnerAction, keyboard: boolean) => void>(() => {});

  useLayoutEffect(() => {
    const section = track.current;
    const pin = stage.current;
    if (!section || !pin) return;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const bill = section.querySelector<HTMLElement>('#project-owewell');
    const journal = section.querySelector<HTMLElement>('#project-worth');
    if (!bill || !journal) return;
    const entranceMarker = section.querySelector<HTMLElement>('.supper-entrance');
    const fromStudio = entranceMarker && section.previousElementSibling?.matches('.studio-route');
    const lampTail = section.querySelector<HTMLElement>('.worth-lamp-tail');
    const finale = section.closest('main')?.querySelector<HTMLElement>('.rear-finish');
    let previousLamp = -1;
    let frame = 0;
    let active = true;
    let inset = parseFloat(getComputedStyle(pin).top) || 0;
    let guide: Guide | null = null;
    let focusTarget: string | null = null;
    let hasSplit = rememberVisit && history.state?.dinnerChoices?.paid === true;
    let favorite = rememberVisit && history.state?.dinnerChoices?.favorite === true;
    setPaid(hasSplit);
    let lastMoment: DinnerMoment | undefined;
    let previousLens = -1;
    let previousFile = -1;

    const paint = (now: number) => {
      frame = 0;
      if (focusTarget) {
        const next = pin.querySelector<HTMLButtonElement>(focusTarget);
        if (document.activeElement !== pin.querySelector('.meal-name')) {
          focusTarget = null;
        } else if (next && !next.disabled && !next.closest('[aria-hidden="true"]')) {
          next.focus({ preventScroll: true });
          focusTarget = null;
        }
      }
      const bounds = section.getBoundingClientRect();
      const entrance = entranceMarker?.offsetHeight ?? 0;
      const tail = lampTail?.offsetHeight ?? 0;
      const run = Math.max(1, bounds.height - pin.clientHeight - entrance - tail);
      const distance = tail && finale ? finale.getBoundingClientRect().top : undefined;
      const offscreen = bounds.top > innerHeight + 32 || bounds.bottom < -32;
      if (fromStudio) {
        const open = !entrance || bounds.top <= inset - entrance;
        const phase = open ? 'open' : 'waiting';
        if (section.dataset.cut !== phase) {
          pin.inert = !open;
          section.dataset.cut = phase;
        }
      }
      if (distance !== undefined && finale) {
        const lamp = motion.matches
          ? Number(distance <= tail * 0.7)
          : 1 - ramp(distance, tail * 0.12, tail);
        if (lamp !== previousLamp) {
          previousLamp = lamp;
          pin.style.setProperty('--worth-lamp', String(lamp));
        }
        finale.toggleAttribute('data-before-worth-cut', distance > 0.5);
      }
      let p = clamp((inset - bounds.top - entrance) / run, 0, 1);
      if (offscreen) {
        guide = null;
        focusTarget = null;
        if (lastMoment !== undefined) return;
        // The browser can mount the scene before landing on its fragment.
        const hash = location.hash;
        const linked =
          hash === '#project-worth' || hash === '#project-owewell'
            ? section.querySelector<HTMLElement>(hash)
            : null;
        p = linked ? (linked.offsetTop - entrance) / run : 0;
      }
      const reduced = motion.matches;
      if (guide && (document.hidden || Math.abs(scrollY - guide.lastY) > 2)) guide = null;
      const guidedPick = guide?.action === 'pick';
      if (guide) {
        const { action, fromY, start, keyboard } = guide;
        const splitting = action === 'split';
        const hold = splitting ? 750 : 0;
        const duration = splitting ? 680 : 780;
        const elapsed = now - start;
        const t = reduced ? 1 : ramp(elapsed, hold, hold + duration);
        const startY = scrollY + bounds.top - inset + entrance;
        const targetY = startY - entrance + (splitting ? journal : bill).offsetTop;
        const nextY = Math.round(fromY + (targetY - fromY) * t);
        if (nextY !== scrollY) window.scrollTo({ top: nextY, behavior: 'instant' });
        guide.lastY = scrollY;
        p = clamp((scrollY - startY) / run, 0, 1);
        if (t === 1) {
          guide = null;
          if (keyboard) focusTarget = splitting ? '.meal-favorite' : '.meal-split';
        }
      }

      const onBill = p >= 0.35;
      const onEntry = p >= 0.85;
      const picked = guidedPick || p >= 0.19;
      let current: DinnerMoment = picked ? 'picked' : 'vote';
      if (onBill) current = hasSplit || p >= 0.55 ? 'split' : 'bill';
      if (onEntry) current = favorite ? 'favorite' : 'entry';
      if (current !== lastMoment) {
        lastMoment = current;
        setMoment(current);
      }
      const lens = reduced ? Number(picked) : ramp(p, 0.055, 0.25);
      const file = reduced ? Number(onEntry) : ramp(p, 0.695, 0.878);
      if (lens !== previousLens || file !== previousFile) {
        previousLens = lens;
        previousFile = file;
        pin.toggleAttribute('data-photo-header', lens > 0.94 && file < 0.29);
        pin.style.setProperty('--photo-card', String(1 - lens));
        pin.style.setProperty('--photo-table', String(lens * (1 - file)));
        pin.style.setProperty('--photo-entry', String(file));
      }
      if (guide || focusTarget) queue();
    };

    function queue() {
      if (active && !frame) frame = requestAnimationFrame(paint);
    }

    const cancel = () => {
      focusTarget = null;
      if (!guide) return;
      guide = null;
      queue();
    };
    const resize = () => {
      inset = parseFloat(getComputedStyle(pin).top) || 0;
      queue();
    };
    const layers = new IntersectionObserver(
      (entries) => {
        section.toggleAttribute('data-nearby', entries[entries.length - 1].isIntersecting);
      },
      { rootMargin: '360px 0px' },
    );
    layers.observe(section);
    const size = new ResizeObserver(resize);
    size.observe(pin);
    if (entranceMarker) size.observe(entranceMarker);
    size.observe(section);
    size.observe(document.body);
    apply.current = (action, keyboard) => {
      if (action === 'favorite') favorite = !favorite;
      else {
        hasSplit = action === 'split';
        setPaid(hasSplit);
        guide = {
          action,
          keyboard,
          fromY: scrollY,
          lastY: scrollY,
          start: performance.now(),
        };
      }
      if (rememberVisit) {
        history.replaceState({ ...history.state, dinnerChoices: { paid: hasSplit, favorite } }, '');
      }
      queue();
    };
    const revealWorth = () => {
      if (finale && finale.getBoundingClientRect().top <= 0.5) {
        journal.scrollIntoView({ block: 'start', behavior: 'instant' });
      }
    };
    pin.addEventListener('focusin', revealWorth);
    const interrupt = ['wheel', 'pointerdown', 'touchstart', 'keydown', 'hashchange', 'pagehide'];
    interrupt.forEach((type) =>
      window.addEventListener(type, cancel, { passive: true, capture: true }),
    );
    document.addEventListener('visibilitychange', cancel);
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', resize);
    window.addEventListener('pageshow', queue);
    motion.addEventListener('change', queue);
    void document.fonts.ready.then(queue);
    paint(performance.now());
    return () => {
      active = false;
      pin.removeEventListener('focusin', revealWorth);
      apply.current = () => {};
      cancelAnimationFrame(frame);
      size.disconnect();
      layers.disconnect();
      section.removeAttribute('data-nearby');
      interrupt.forEach((type) => window.removeEventListener(type, cancel, true));
      document.removeEventListener('visibilitychange', cancel);
      window.removeEventListener('scroll', queue);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pageshow', queue);
      if (fromStudio) {
        pin.inert = false;
        delete section.dataset.cut;
      }
      pin.style.removeProperty('--worth-lamp');
      finale?.removeAttribute('data-before-worth-cut');
      motion.removeEventListener('change', queue);
    };
  }, [track, stage, rememberVisit]);

  return {
    moment,
    paid,
    act: (action: DinnerAction, keyboard = false) => apply.current(action, keyboard),
  };
}
