function ramp(time: number, start: number, end: number) {
  const t = Math.min(1, Math.max(0, (time - start) / (end - start)));
  return t * t * (3 - 2 * t);
}

function measure(element: Element) {
  const box = element.getBoundingClientRect();
  return { x: box.left + box.width / 2, y: box.top + box.height / 2, width: box.width };
}

function readPoster(destination: string) {
  const svg = document.querySelector<SVGSVGElement>(
    '.engineering-handoff[data-next="' + destination + '"] .engineering-preview-art',
  );
  if (!svg) return;
  const box = svg.getBoundingClientRect();
  if (!box.width || box.bottom <= 0 || box.top >= innerHeight) return;
  const layers = [...svg.querySelectorAll<SVGGElement>('[data-slot]')].map(measure);
  if (layers.some((layer) => !layer.width)) return;
  return { svg, box, layers };
}

function readDiagram(migration: boolean) {
  const diagram = document.querySelector(migration ? '.migration-diagram' : '.rewrite-stack');
  if (!diagram) return;
  const box = diagram.getBoundingClientRect();
  if (!box.width || box.bottom <= 0 || box.top >= innerHeight) return;
  const nodes = migration
    ? Array.from(document.querySelectorAll('.migration-diagram > g[transform] > g[transform]'))
    : ['.rewrite-form', '.rewrite-service', '.rewrite-storage'].map((s) =>
        diagram.querySelector(s),
      );
  if (migration && nodes.length !== 6) return;
  if (!nodes.every((node): node is Element => !!node)) return;
  const points = nodes.map(measure);
  if (points.some((p) => !p.width)) return;
  // The source/destination columns are painted bottom first. Pair the two plates of each row.
  return migration ? [2, 5, 1, 4, 0, 3].map((i) => points[i]) : points;
}

type Poster = NonNullable<ReturnType<typeof readPoster>>;
type Point = ReturnType<typeof measure>;

function animate(poster: Poster, target: Point[], reverse: boolean, migration: boolean) {
  const { box, svg, layers } = poster;
  const art = svg.cloneNode(true) as SVGSVGElement;
  const guides = art.querySelector<SVGGElement>('.engineering-guides')!;
  const units = 660 / box.width;
  const paths = Array.from(art.querySelectorAll<SVGGElement>('[data-slot]'), (node, j) => {
    const slot = Number(node.dataset.slot);
    const i = migration ? Math.floor(slot / 2) : slot;
    const start = layers[j];
    const finish = target[slot];
    const x = (finish.x - start.x) * units;
    const y = (finish.y - start.y) * units;
    const scale = finish.width / start.width;
    const lift = (i - 1) * (migration ? 48 : 50) - 14;
    const drift = migration ? (slot % 2 ? 32 : -32) : 24;
    const opacity = Number(node.getAttribute('opacity') ?? 1);
    const delay = i * 0.035;
    return (t: number) => {
      const slide = ramp(t, 0.1 + delay, 0.73 + delay);
      const rise = ramp(t, 0, 0.24 + delay) * (1 - slide);
      const tx = slide * x + rise * drift;
      const ty = slide * y + rise * lift;
      const size = 1 + rise * 0.035 + slide * (scale - 1);
      node.style.transform = 'translate(' + tx + 'px,' + ty + 'px) scale(' + size + ')';
      if (!reverse) node.style.opacity = String(opacity * (1 - ramp(t, 0.67 + delay, 0.9 + delay)));
    };
  });
  const layer = document.createElement('div');
  layer.className = 'engineering-transfer';
  layer.setAttribute('aria-hidden', 'true');
  if (svg.isConnected) {
    // During a return the mounted artwork already supplies the gradient definitions.
    art.querySelector('defs')?.remove();
    svg.style.visibility = 'hidden';
  }
  Object.assign(art.style, {
    left: box.left + 'px',
    top: box.top + 'px',
    width: box.width + 'px',
    height: box.height + 'px',
  });
  layer.append(art);
  document.body.append(layer);
  const top = scrollY;
  const start = performance.now();
  let timer = 0;
  const cleanup = () => {
    cancelAnimationFrame(timer);
    layer.remove();
    svg.style.removeProperty('visibility');
    window.removeEventListener('resize', cleanup);
    window.removeEventListener('scroll', onScroll);
    document.removeEventListener('visibilitychange', cleanup);
  };
  function onScroll() {
    if (Math.abs(top - scrollY) > 1) cleanup();
  }
  function tick(now: number) {
    const elapsed = Math.max(0, (now - start) / 1100);
    if (elapsed >= 1) return cleanup();
    const t = reverse ? 1 - elapsed : elapsed;
    layer.style.backgroundColor = 'rgba(14,17,20,' + (1 - ramp(elapsed, 0.34, 0.97)) + ')';
    guides.style.opacity = String(1 - ramp(t, 0, 0.36));
    paths.forEach((draw) => draw(t));
    timer = requestAnimationFrame(tick);
  }
  window.addEventListener('resize', cleanup);
  window.addEventListener('scroll', onScroll);
  document.addEventListener('visibilitychange', cleanup);
  tick(start);
  return cleanup;
}

// Measure the outgoing page now, then read the incoming geometry after React swaps the story.
export function prepareEngineeringTransition(destination: string, reverse = false) {
  const migration = destination === 'publisher-account-migrations';
  if (!migration && destination !== 'monolith-django-rest-react-rewrite') return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const priorPoster = reverse ? undefined : readPoster(destination);
  const priorDiagram = reverse ? readDiagram(migration) : undefined;
  if (!priorPoster && !priorDiagram) return;
  return () => {
    const poster = priorPoster ?? readPoster(destination);
    const diagram = priorDiagram ?? readDiagram(migration);
    if (!poster || !diagram?.length || poster.layers.length !== diagram.length) return;
    return animate(poster, diagram, reverse, migration);
  };
}
