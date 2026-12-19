import { useEffect } from 'react';
import {
  CAR_OUTLINE_EVENT,
  createShowroomRise,
  createWheelFollow,
  riseProgress,
  RISE_SPAN,
} from '../ui/showcase/opening/showroomRise';
import { GLOBE_CUT_VIEWPORT_FRACTION } from '../config';
import { advanceQuake } from '../ui/showcase/quakeProgress';
import { clamp } from '../math';
import { useAppStore } from '../store';

const ART = '.orbit-art[data-poster="true"]';
const PULSE = 'data-kamchatka-pulse';

function smoothProgress(value: number, start: number, end: number) {
  const t = clamp((value - start) / (end - start), 0, 1);
  return t * t * (3 - 2 * t);
}

function posterMarker(poster: HTMLElement) {
  const image = poster.querySelector('img');
  if (!image?.naturalWidth) return;

  const { clientWidth: width, clientHeight: height } = poster;
  if (!height || !width) return;
  const [pinX, pinY] = image.currentSrc.endsWith('-short.webp')
    ? [202 / 375, 96 / 273]
    : image.currentSrc.endsWith('-phone.webp')
      ? [214 / 390, 122 / 346]
      : [628 / 1170, 264 / 765];
  const scale = Math.min(width / image.naturalWidth, height / image.naturalHeight);
  const contain = getComputedStyle(image).objectFit === 'contain';
  const imageWidth = contain ? image.naturalWidth * scale : width;
  const imageHeight = contain ? image.naturalHeight * scale : height;
  const x = (width - imageWidth) / 2 + imageWidth * pinX;
  const y = (height - imageHeight) / 2 + imageHeight * pinY;
  return { x, y, width, height };
}

function revealMarker(
  poster: HTMLElement,
  marker: NonNullable<ReturnType<typeof posterMarker>>,
  rect: DOMRect,
  viewport: number,
) {
  const { x, y, height } = marker;
  const viewportY = rect.top + (y / height) * rect.height;
  if (viewportY < viewport * 0.22 || viewportY > viewport * 0.68) return false;

  poster.style.setProperty('--kamchatka-x', `${x}px`);
  poster.style.setProperty('--kamchatka-y', `${y}px`);
  poster.setAttribute(PULSE, '');
  return true;
}

export function useShowroomTransition() {
  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    const intro = document.getElementById('sec-intro');
    const work = document.getElementById('sec-work');
    const contact = document.getElementById('sec-contact');
    if (!intro || !work || !contact) return;

    const quake = work.querySelector<HTMLElement>('.quake-journey-run');
    const track = quake?.querySelector<HTMLElement>('.quake-reading-track');
    const header = document.querySelector<HTMLElement>('.portfolio-header');
    const root = document.documentElement;
    const follow = createWheelFollow();
    const wheel = (event: WheelEvent) => follow.wheel(event, performance.now());
    const rise = createShowroomRise(root, quake ?? undefined);
    root.setAttribute('data-featured-globe-cut', '');
    const { refs } = useAppStore.getState();
    let frame = 0;
    let focus = 0;
    let previousTime = 0;
    let visitedIntro = false;
    let highlighted = !!location.hash && location.hash !== '#sec-intro';
    let lastScroll = scrollY;
    let pulsingPoster: HTMLElement | null = null;
    let openingEnd = Infinity;
    let lastScrim = -1;
    let lastDock = -1;
    refs.floorReflection = 1;
    root.style.setProperty('--stage-opacity', '1');
    const clearPulse = () => {
      pulsingPoster?.removeAttribute(PULSE);
      pulsingPoster?.style.removeProperty('--kamchatka-x');
      pulsingPoster?.style.removeProperty('--kamchatka-y');
      pulsingPoster = null;
    };
    const paint = (now: number) => {
      frame = 0;
      const h = Math.max(1, innerHeight);
      const progress = scrollY / h;
      const reduced = media.matches;
      const phone = innerWidth < 768;
      const headerTravel = phone ? 62 : 88;
      const headerScrim = reduced
        ? Number(scrollY >= headerTravel / 2)
        : smoothProgress(scrollY, 0, headerTravel);
      const movingForward = scrollY >= lastScroll;
      lastScroll = scrollY;
      if (progress < 0.05) visitedIntro = true;

      const workTop = work.getBoundingClientRect().top;
      // Paint the final state even on a jump, then sleep until a return or a layout change.
      openingEnd = workTop <= -2 * h ? scrollY + workTop + 2 * h : Infinity;
      const handingOff =
        !reduced && workTop > 1 && workTop < h && contact.getBoundingClientRect().top >= h;
      root.toggleAttribute('data-showroom-handoff', handingOff);
      const beforeCut = !reduced && workTop > h * GLOBE_CUT_VIEWPORT_FRACTION;
      root.toggleAttribute('data-before-globe-cut', beforeCut);
      // Once the orbit stops, reuse that exact frame while the title clears.
      const app = useAppStore.getState();
      const hold =
        scrollY > 1 &&
        h >= 500 &&
        !!refs.carModel &&
        !refs.onOpeningFrame &&
        !app.isCarLoading &&
        !app.hasManualView &&
        !document.body.classList.contains('orbiting');
      const park = !reduced && (!beforeCut || hold);
      if (root.hasAttribute('data-showroom-parked') !== park) {
        root.toggleAttribute('data-showroom-parked', park);
        if (park && beforeCut) window.dispatchEvent(new Event(CAR_OUTLINE_EVENT));
      }
      const travelAfterCut = GLOBE_CUT_VIEWPORT_FRACTION - workTop / h;
      const animate =
        !!quake && !beforeCut && !reduced && h >= 500 && !quake.hasAttribute('data-report-open');
      const position = follow.sample(scrollY, now, animate && travelAfterCut < RISE_SPAN);
      if (position !== scrollY) schedule();
      const opening = animate
        ? riseProgress(Math.max(0, travelAfterCut + (position - scrollY) / h))
        : 0;
      rise(opening, innerWidth < 520 || (innerWidth <= 960 && innerWidth < h));
      // Use the section's natural position. Its pinned position can stay still while scrolling.
      if (quake) {
        // Leave room for the wide rotating globe before centering the recorded event.
        const target = reduced ? 1 : smoothProgress(travelAfterCut, 0.3, 0.56);
        const gap = target - focus;
        const dt = Math.min(80, Math.max(8, now - previousTime));
        const visible = !beforeCut && workTop > -h;
        focus =
          !visible || reduced || Math.abs(gap) < 0.0008
            ? target
            : focus + gap * (1 - Math.exp(-dt / 64));
        previousTime = now;
        advanceQuake(quake, focus, reduced);
        // Returning from the comparison mounts a fresh set of depth readings.
        const reading =
          !reduced && workTop <= 0 && workTop > -h * 2
            ? quake.querySelector<HTMLElement>('.quake-journey-readings')
            : null;
        if (reading && header) {
          const clearance =
            reading.getBoundingClientRect().top - header.getBoundingClientRect().bottom;
          quake.style.setProperty('--globe-depth-reveal', String(smoothProgress(clearance, 4, 32)));
        } else {
          quake.style.removeProperty('--globe-depth-reveal');
        }
        if (focus !== target) schedule();
      }

      const cutScroll = Math.max(1, scrollY + workTop - h * GLOBE_CUT_VIEWPORT_FRACTION);
      const dock = reduced ? -1 : 1 - smoothProgress(scrollY / cutScroll, 0.04, 0.72);
      intro.style.setProperty('--intro-title-offset', `${clamp(scrollY, 0, cutScroll)}px`);
      root.toggleAttribute('data-intro-cleared', dock === 0);
      if (dock !== lastDock) {
        lastDock = dock;
        if (reduced) root.style.removeProperty('--garage-controls-opacity');
        else root.style.setProperty('--garage-controls-opacity', String(dock));
      }
      if (headerScrim !== lastScrim) {
        lastScrim = headerScrim;
        header?.style.setProperty('--header-scrim', String(headerScrim));
      }

      const poster =
        !reduced && (pulsingPoster || (!beforeCut && workTop > -h))
          ? work.querySelector<HTMLElement>(ART)
          : null;
      const pending =
        poster?.closest('.orbit-feature')?.getAttribute('data-globe-phase') !== 'ready';
      const marker = poster && pending ? posterMarker(poster) : undefined;
      if (marker && track) {
        track.style.setProperty('--poster-pin-x', `${(marker.x / marker.width) * 100}%`);
        track.style.setProperty('--poster-pin-y', `${(marker.y / marker.height) * 100}%`);
      }

      if (pulsingPoster && (pulsingPoster !== poster || !movingForward)) clearPulse();
      if (
        !beforeCut &&
        (h < 500 || opening >= 0.68) &&
        !highlighted &&
        visitedIntro &&
        movingForward &&
        poster &&
        marker
      ) {
        const rect = poster.getBoundingClientRect();
        highlighted = rect.top < h && revealMarker(poster, marker, rect, h);
        if (highlighted) pulsingPoster = poster;
      }
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(paint);
    };
    const endPulse = (event: AnimationEvent) => {
      if (event.target === pulsingPoster && event.animationName === 'kamchatka-pulse') clearPulse();
    };
    const revealFocusedGlobe = (event: FocusEvent) => {
      if (
        (root.hasAttribute('data-before-globe-cut') ||
          (root.hasAttribute('data-opening-rise') && root.dataset.openingRise !== 'ready')) &&
        event.target instanceof Node &&
        quake?.contains(event.target)
      ) {
        work.scrollIntoView({ block: 'start', behavior: 'instant' });
      }
    };
    const resumeIntro = () => {
      if (root.hasAttribute('data-before-globe-cut')) root.removeAttribute('data-showroom-parked');
    };
    const onScroll = () => {
      if (scrollY <= openingEnd) schedule();
    };
    addEventListener('pointerdown', resumeIntro, { passive: true });
    addEventListener('keydown', resumeIntro);
    addEventListener('wheel', wheel, { passive: true });
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', schedule);
    media.addEventListener('change', schedule);
    work.addEventListener('load', schedule, true);
    work.addEventListener('focusin', revealFocusedGlobe);
    work.addEventListener('animationend', endPulse);
    work.addEventListener('animationcancel', endPulse);
    paint(performance.now());
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener('pointerdown', resumeIntro);
      removeEventListener('keydown', resumeIntro);
      removeEventListener('wheel', wheel);
      removeEventListener('scroll', onScroll);
      removeEventListener('resize', schedule);
      rise(0, false);
      root.removeAttribute('data-intro-cleared');
      intro.style.removeProperty('--intro-title-offset');
      quake?.style.removeProperty('--globe-depth-reveal');
      track?.style.removeProperty('--poster-pin-x');
      track?.style.removeProperty('--poster-pin-y');
      media.removeEventListener('change', schedule);
      work.removeEventListener('load', schedule, true);
      work.removeEventListener('focusin', revealFocusedGlobe);
      work.removeEventListener('animationend', endPulse);
      work.removeEventListener('animationcancel', endPulse);
      clearPulse();
      refs.floorReflection = 1;
      root.removeAttribute('data-showroom-handoff');
      root.removeAttribute('data-featured-globe-cut');
      root.removeAttribute('data-before-globe-cut');
      root.removeAttribute('data-showroom-parked');
      header?.style.removeProperty('--header-scrim');
      for (const name of ['--stage-opacity', '--garage-controls-opacity']) {
        root.style.removeProperty(name);
      }
    };
  }, []);
}
