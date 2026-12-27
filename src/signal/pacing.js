// Build with --mode motion for the local comparison. The regular deployment keeps its timing.
export const preview = import.meta.env.MODE === 'motion';
let navigating = false;
let resumeAt = 0;

export function navigation(active) {
  navigating = active;
}

function defer() {
  resumeAt = performance.now() + 180;
}
if (preview) {
  for (const name of ['scroll', 'wheel', 'touchmove']) {
    addEventListener(name, defer, { passive: true });
  }
}

// Split CPU and GPU setup at points that can yield without publishing an
// incomplete frame. Input wins even if the assets arrive halfway down the page.
export async function checkpoint() {
  await new Promise(requestAnimationFrame);
  while (navigating || performance.now() < resumeAt) {
    await new Promise((resolve) => setTimeout(resolve, Math.max(32, resumeAt - performance.now())));
  }
}
