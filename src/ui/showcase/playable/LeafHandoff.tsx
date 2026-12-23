import { useEffect, useRef, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { easedProgress as ease } from '../../../hooks/useScrollStudy';
import { lerp } from '../../../math';
import { followWheel } from '../../../hooks/wheelFollow';
import { pointCount } from '../catDrawing';
import type { SheetGeometry } from './sheetGeometry';

export function LeafHandoff({
  lane,
  board,
  geometry,
}: {
  lane: RefObject<HTMLDivElement>;
  board: RefObject<HTMLCanvasElement>;
  geometry: RefObject<SheetGeometry>;
}) {
  const svg = useRef<SVGSVGElement>(null);
  useEffect(() => {
    const garden = document.getElementById('project-bloomnote');
    const stage = lane.current,
      canvas = board.current,
      desk = stage?.querySelector<HTMLElement>('.studio-desk-pin'),
      layer = svg.current;
    if (!garden || !stage || !canvas || !desk || !layer) return;
    const pin = garden.querySelector<HTMLElement>('.garden-pin')!;
    const title = garden.querySelector<HTMLElement>('.studio-garden-head')!;
    const outline = layer.querySelector<SVGGElement>('.leaf-art')!;
    const trail = layer.querySelector('polyline')!;
    const motes = layer.querySelectorAll('circle');
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0,
      ink = -1;
    let listening = false;
    let previousPan = 0;
    let origin: DOMMatrix | null = null;
    let inset = 0,
      height = 0;
    let source: SVGEllipseElement | null = null;
    const nearby = new Set<Element>();
    const follow = followWheel(schedule);

    function showInk(visible: number) {
      if (visible === ink) return;
      ink = visible;
      canvas!.dataset.inkPoints = String(visible);
      canvas!.dispatchEvent(new CustomEvent('studio-ink', { detail: visible }));
    }
    function finish(covered = false) {
      pin.toggleAttribute('data-covered', covered);
      if (source) {
        layer!.style.visibility = 'hidden';
        source.removeAttribute('data-shed');
        pin.style.removeProperty('transform');
        title.style.removeProperty('opacity');
        stage!.style.removeProperty('pointer-events');
        desk!.removeAttribute('data-leaf');
        desk!.style.removeProperty('opacity');
        desk!.style.removeProperty('--ink-tools');
        desk!.removeAttribute('data-arriving');
        source = null;
        origin = null;
        previousPan = 0;
      }
      showInk(pointCount);
    }
    function update() {
      frame = 0;
      const offset = stage!.getBoundingClientRect().top - inset;
      const distance = follow.read(
        offset,
        !media.matches && !!nearby.size && offset > 1 && offset < height - 1,
      );
      const progress = 1 - distance / height;
      if (media.matches || !nearby.size || !height || distance <= 1 || height - distance <= 1) {
        finish(!media.matches && distance <= 1);
        return;
      }
      const leaf = garden!.querySelector<SVGEllipseElement>(
        'button[aria-pressed=true] [data-travel-leaf]',
      );
      if (!leaf) {
        finish();
        return;
      }
      const p = ease(progress, 0, 0.61);
      // The garden stays pinned. Undo its pan once to recover the flower's resting position.
      if (source !== leaf) origin = null;
      if (p < 1 && !origin) {
        origin = leaf.getScreenCTM();
        if (origin) origin.f += previousPan;
      }
      const matrix = origin;
      if (source !== leaf) {
        source?.removeAttribute('data-shed');
        source = leaf;
        source.setAttribute('data-shed', '');
        desk!.setAttribute('data-leaf', '');
      }
      const dissolve = ease(progress, 0.09, 0.51);
      const pan = Math.min(186, height * 0.18) * dissolve;
      previousPan = pan;
      pin.toggleAttribute('data-covered', dissolve === 1);
      title.style.opacity = String(1 - ease(progress, 0.06, 0.23));
      stage!.style.pointerEvents = progress < 0.3 ? 'none' : 'auto';
      pin.style.transform = `translate3d(0, ${-pan}px, 0)`;
      desk!.style.opacity = String(dissolve);
      desk!.style.setProperty('--ink-tools', String(ease(progress, 0.89, 1)));
      desk!.toggleAttribute('data-arriving', progress < 0.95);
      showInk(Math.round(pointCount * ease(progress, 0.44, 0.84)));
      if (p >= 1) {
        layer!.style.visibility = 'hidden';
        return;
      }
      if (!matrix) {
        finish();
        return;
      }
      const center = new DOMPoint(leaf.cx.baseVal.value, leaf.cy.baseVal.value).matrixTransform(
        matrix,
      );
      const rx = leaf.rx.baseVal.value * Math.hypot(matrix.a, matrix.b);
      const { screen, first } = geometry.current!;
      // The guide starts at the left ear. A saved drawing starts at the visitor's first mark.
      const [ix, iy] = first ?? [203 + ((340 - 259) * 595) / 441, 38 + ((192 - 113) * 524) / 388];
      const tx = screen.x + ix * screen.scale;
      const ty = inset + screen.y + iy * screen.scale;
      const k = Math.min(1, innerWidth / 760, height / 510);
      const at = (v: number) => {
        const arc = Math.sin(v * Math.PI);
        return [
          lerp(center.x, tx, v) + (Math.sin(Math.PI * 2 * v) * 121 + arc * 50) * k,
          lerp(center.y, ty, v) - arc * Math.min(187, height * 0.21),
        ];
      };
      const [x, y] = at(p);
      const arc = Math.sin(Math.PI * p);
      const scale = (rx / 16 + arc * 4.1 * k) * (1 - ease(p, 0.91, 1));
      const angle = Math.atan2(matrix.b, matrix.a) + 3.85 * p - 0.8 * Math.sin(2 * Math.PI * p);
      outline.setAttribute(
        'transform',
        `translate(${x} ${y}) rotate(${(angle * 180) / Math.PI}) scale(${scale})`,
      );
      const tail = Array.from({ length: 26 }, (_, i) => at(Math.max(0, p - 0.37 * (1 - i / 25))));
      trail.setAttribute('points', tail.map((pair) => pair.join(',')).join(' '));
      trail.setAttribute('stroke-width', String(2.3 * k));
      trail.setAttribute('opacity', String(arc * 0.7));
      motes.forEach((dot, i) => {
        const [mx, my] = tail[2 + i * 3];
        dot.setAttribute('cx', String(mx + k * Math.sin(i * 47) * 38));
        dot.setAttribute('cy', String(my + k * Math.cos(i * 24) * 30));
        dot.setAttribute('r', String((1 + i * 0.26) * k));
        dot.setAttribute('opacity', String(arc * 0.82));
      });
      layer!.style.visibility = 'visible';
    }
    function focusPanel(event: FocusEvent) {
      const target = event.target;
      if (!source || !(target instanceof Element) || !target.matches(':focus-visible')) return;
      const panel = target.closest('#project-iguess, #project-bloomnote');
      if (!panel || target.closest('[role="dialog"]')) return;
      finish();
      panel.scrollIntoView({ block: 'start', behavior: 'instant' });
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    function observe(entries: IntersectionObserverEntry[]) {
      for (const entry of entries) {
        if (entry.isIntersecting) nearby.add(entry.target);
        else nearby.delete(entry.target);
      }
      const active = Boolean(nearby.size);
      if (active !== listening) {
        listening = active;
        pin.toggleAttribute('data-nearby', active);
        if (active) window.addEventListener('scroll', schedule, { passive: true });
        else window.removeEventListener('scroll', schedule);
      }
      schedule();
    }
    const watch = new IntersectionObserver(observe, { rootMargin: '90px 0px' });
    watch.observe(garden);
    watch.observe(stage);
    const size = new ResizeObserver(() => {
      // Taller gardens must scroll to their last row before the leaf takes off.
      origin = null;
      inset = parseFloat(getComputedStyle(desk).top) || 0;
      height = desk.clientHeight;
      const top = inset + height - garden.clientHeight;
      garden.style.setProperty('--garden-top', top + 'px');
      schedule();
    });
    size.observe(garden);
    size.observe(stage);
    size.observe(canvas);
    size.observe(desk);
    size.observe(garden.querySelector('.studio-flower-bed')!);
    const selection = new MutationObserver(() => {
      origin = null;
      schedule();
    });
    selection.observe(garden, {
      attributes: true,
      attributeFilter: ['data-selected-flower'],
    });
    media.addEventListener('change', schedule);
    desk.addEventListener('focusin', focusPanel);
    garden.addEventListener('focusin', focusPanel);
    return () => {
      cancelAnimationFrame(frame);
      follow.dispose();
      watch.disconnect();
      size.disconnect();
      pin.removeAttribute('data-nearby');
      garden.style.removeProperty('--garden-top');
      selection.disconnect();
      window.removeEventListener('scroll', schedule);
      media.removeEventListener('change', schedule);
      desk.removeEventListener('focusin', focusPanel);
      garden.removeEventListener('focusin', focusPanel);
      finish();
    };
  }, [lane, board, geometry]);

  return createPortal(
    <svg ref={svg} className="studio-leaf-flight" aria-hidden="true">
      <defs>
        <linearGradient id="leaf-pigment" x1="0" y1="1" x2="1" y2="0">
          <stop stopColor="#58774b" />
          <stop offset=".45" stopColor="#82c795" />
          <stop offset="1" stopColor="#ffe795" />
        </linearGradient>
        <radialGradient id="leaf-pollen">
          <stop stopColor="#fff0b8" stopOpacity=".64" />
          <stop offset="1" stopColor="#fff0b8" stopOpacity="0" />
        </radialGradient>
      </defs>
      <polyline fill="none" stroke="#9be5bd" strokeLinecap="round" />
      {Array.from({ length: 8 }, (_, i) => (
        <circle key={i} fill="#ffe196" />
      ))}
      <g className="leaf-art">
        <path fill="url(#leaf-pigment)" d="M-16 0C-8-10 4-10 16-1C9 7-6 12-16 0Z" />
        <path fill="#1c6a5a" fillOpacity=".3" d="M-16 0Q0 2 16-1C9 7-6 12-16 0Z" />
        <path
          stroke="#dbf7bd"
          strokeWidth=".38"
          strokeLinecap="round"
          fill="none"
          d="M-15 0Q0 2 13-.7M-9 .5Q-6-1-4-4.4M-9 .5Q-6 3-5 5M-4 .5Q-1-1 1-4.4M-4 .5Q-1 3 0 5M1 .5Q4-1 6-4.4M1 .5Q4 3 5 5M6 .5Q9-1 11-3M6 .5Q9 3 10 3"
        />
        <ellipse cx="12" cy="-1" rx="10" ry="10" fill="url(#leaf-pollen)" />
      </g>
    </svg>,
    document.body,
  );
}
