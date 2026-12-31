import { stagedMotion, progressiveLoading } from './pacing.js';
import { section, reduced as media } from './opening.js';
export let render,
  tried = false;
export function prepareLens(world, notify) {
  function warm() {
    if (tried || media.matches) return;
    tried = true;
    import('./lens.js')
      .then((m) => m.makeLens(world))
      .then((fn) => {
        render = fn;
        notify();
      })
      .catch(() => {
        render = null;
      });
  }
  world.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();

    render = null;
    notify();
  });
  world.addEventListener('webglcontextrestored', () => {
    tried = false;
    warm();
  });
  // Progressive starts with the car assets ready or on an early approach to Work.
  if (section || (stagedMotion && !progressiveLoading)) warm();
  else if (!progressiveLoading) {
    const until = performance.now() + 6500;
    const defer = () => {
      if (document.querySelector('.open').dataset.ready === 'yes' || performance.now() > until)
        warm();
      else setTimeout(defer, 520);
    };
    setTimeout(defer, 1700);
  }
  media.addEventListener('change', warm);
  return warm;
}
