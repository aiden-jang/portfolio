import { openWalkthrough } from '../../ui/readingOrigin';

const targets = ['.project-full', '.project-next', '.all-work'];
export function rememberReading(root) {
  const details = [...root.querySelectorAll('details')];
  targets.forEach((selector, index) => {
    const link = root.querySelector(selector);
    link.addEventListener('click', (event) => {
      if (
        event.defaultPrevented ||
        event.button ||
        event.metaKey ||
        event.shiftKey ||
        event.ctrlKey ||
        event.altKey
      )
        return;
      const projectPlace = {
        slug: root.dataset.case,
        index,
        top: link.getBoundingClientRect().top,
        open: details.map((d) => d.open),
      };
      history.replaceState({ ...history.state, projectPlace }, '');
      if (selector === '.project-full') {
        event.preventDefault();
        openWalkthrough(link.href);
      }
    });
  });
}

// A fresh document can replace the dialog on Back. Align the link, even after rotation.
export function restoreReading(root) {
  const place = history.state?.projectPlace;
  if (!place || place.slug !== root.dataset.case || !targets[place.index]) return false;
  const link = root.querySelector(targets[place.index]);
  root.querySelectorAll('details').forEach((d, i) => {
    d.open = place.open[i];
  });
  const viewport = root instanceof HTMLDialogElement ? root : window;
  const align = () => {
    if (!link.isConnected) return;
    const y = Math.max(0, Math.min(innerHeight - link.offsetHeight, place.top));
    viewport.scrollBy({ top: link.getBoundingClientRect().top - y, behavior: 'instant' });
    link.focus({ preventScroll: true });
  };
  align();
  document.fonts.ready.then(() => requestAnimationFrame(align));
  return true;
}
