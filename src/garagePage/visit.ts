const arrivalKey = 'signal:garage-arrival';
type ReturnPoint = { car: number; y: number; width: number; height: number; offset: number };

export function rememberVisit(link: HTMLAnchorElement, garage: HTMLElement, car: number) {
  const point: ReturnPoint = {
    car,
    y: scrollY,
    width: innerWidth,
    height: innerHeight,
    offset: -garage.getBoundingClientRect().top / Math.max(innerHeight, 1),
  };
  try {
    history.replaceState({ ...history.state, signalReturn: point }, '');
    sessionStorage.setItem(arrivalKey, JSON.stringify({ url: link.href, time: Date.now() }));
  } catch {
    // Browser Back still has the return point if per-tab storage is disabled.
  }
}

export function returnPoint(): ReturnPoint | undefined {
  return history.state?.signalReturn;
}

export function restoreVisit(link: HTMLAnchorElement, garage: HTMLElement) {
  const point = returnPoint();
  if (!point) return;
  const sameLayout = point.width === innerWidth && point.height === innerHeight;
  const y = sameLayout
    ? point.y
    : scrollY + garage.getBoundingClientRect().top + point.offset * innerHeight;
  scrollTo(0, y);
  link.focus({ preventScroll: true });
  // Forward can reopen the Garage. Keep this entry resumable until the visitor moves on.
  return () => {
    const other = { ...history.state };
    delete other.signalReturn;
    history.replaceState(other, '');
  };
}

// Only the tab that followed the portfolio link should navigate back in history.
// A direct or shared shot always has a deterministic way to reach the portfolio.
export function acceptVisit() {
  try {
    const raw = sessionStorage.getItem(arrivalKey);
    if (!raw) return;
    sessionStorage.removeItem(arrivalKey);
    const visit = JSON.parse(raw);
    if (visit.url === location.href && Date.now() - visit.time < 60000 && history.length > 1) {
      history.replaceState({ ...history.state, fromSignal: true }, '');
    }
  } catch {
    return;
  }
}

export function backToSignal() {
  if (history.state?.fromSignal && history.length > 1) history.back();
  else location.replace('/?start=garage');
}
