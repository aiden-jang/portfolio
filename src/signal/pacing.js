// Production uses the approved Safari playback and waterfront settings.
export const safari = import.meta.env.MODE === 'safari' || import.meta.env.MODE === 'production';
export const progressive = safari || import.meta.env.MODE === 'progressive';
export const preview = progressive || import.meta.env.MODE === 'motion';
export let meter;
if (
  import.meta.env.MODE !== 'production' &&
  progressive &&
  new URLSearchParams(location.search).get('meter') === '1'
) {
  import('./meter.js').then(({ monitor }) => {
    meter = monitor(safari ? 'B+' : 'B');
  });
}
let navigating = false;
let resumeAt = 0;

export function navigation(active) {
  navigating = active;
}

function defer(event) {
  // Layout invalidations also dispatch scroll but need no settling time.
  if (progressive && !event.isTrusted) return;
  resumeAt = performance.now() + 180;
}
if (preview) {
  for (const name of ['scroll', 'wheel', 'touchmove']) {
    addEventListener(name, defer, { passive: true });
  }
}

// Split CPU and GPU setup at points that can yield without publishing an
// incomplete frame. Input wins even if the assets arrive halfway down the page.
let sliceStart = 0;
export async function checkpoint(needed) {
  // Short setup steps can share a frame. Always yield after a long step or input.
  const now = performance.now();
  if (progressive && !navigating && now >= resumeAt && now - sliceStart < 5) return;
  await new Promise(requestAnimationFrame);
  while (navigating || (performance.now() < resumeAt && !needed?.())) {
    const delay = needed ? 32 : Math.max(32, resumeAt - performance.now());
    await new Promise((resolve) => setTimeout(resolve, delay));
  }
  if (progressive) sliceStart = performance.now();
}
