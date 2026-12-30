import { saveSelection } from '../garagePage/modelHandoff';

let ferrari;
let requested = false;
function passFerrari() {
  if (!requested || !ferrari) return;
  saveSelection(ferrari.path, ferrari.bytes);
  requested = false;
}
export function offerFerrari(path, bytes) {
  ferrari = { path, bytes };
  passFerrari();
}

const loaded = new Set();
let manifest;

function eligible() {
  const network = navigator.connection;
  return (
    !document.hidden &&
    !network?.saveData &&
    (!network?.effectiveType || network.effectiveType === '4g')
  );
}

async function prefetch(path) {
  if (!path || loaded.has(path) || !eligible()) return;
  loaded.add(path);
  try {
    const response = await fetch(path, { priority: 'low', cache: 'force-cache' });
    if (!response.ok) throw new Error();
    await response.body?.pipeTo(new WritableStream());
  } catch {
    loaded.delete(path);
  }
}

export function prepareGarage(link, selected) {
  let near = false;
  let departing = false;
  let timer;
  let previous;
  async function warm() {
    if (departing || !eligible() || !near || document.querySelector('dialog[open]')) return;
    const id = selected();
    if (previous !== id) {
      requested = id === 0;
      previous = id;
      passFerrari();
    }
    if (!manifest) {
      manifest = fetch('/garage/preload.json', { priority: 'low' })
        .then((r) => r.json())
        .catch(() => null);
    }
    const plan = await manifest;
    if (!plan) manifest = undefined;
    // The manifest can arrive after the tap but before WebKit hides the page.
    if (departing || !near || !plan || !eligible()) return;
    const finish = plan.finishes[id];
    if (finish && selected() === id) void prefetch('/' + finish);
    const page = innerWidth < 768 ? 'mobile' : 'desktop';
    const files = ['midtown.jpg', 'floor.jpg', 'concrete.jpg', 'plate-' + page + '.jpg'];
    for (const file of files) {
      const path = '/showroom/studio/' + file;
      if (loaded.has(path)) continue;
      loaded.add(path);
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.fetchPriority = 'low';
      img.onerror = () => loaded.delete(path);
      img.src = path;
    }
    void prefetch('/showroom/after-hours.planes.gz');
    for (const file of plan.common) void prefetch('/' + file);
  }
  function schedule() {
    if (selected() !== 0) requested = false;
    clearTimeout(timer);
    if (near && !departing) timer = setTimeout(warm, 320);
  }
  function depart() {
    departing = true;
    clearTimeout(timer);
  }
  const observer = new IntersectionObserver(
    ([entry]) => {
      near = entry.isIntersecting;
      schedule();
    },
    { rootMargin: '0px 0px 25% 0px' },
  );
  observer.observe(link);
  link.addEventListener('pointerenter', warm);
  link.addEventListener('focus', warm);
  window.addEventListener('pagehide', depart);
  window.addEventListener('pageshow', (event) => {
    if (!event.persisted) return;
    departing = false;
    schedule();
  });
  return { schedule, depart };
}
