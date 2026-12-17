import { storyAtLocation } from '../ui/creative/storyRoutes';
import { projectArrivalAnchors } from './scrollArrival';

type Bookmark = { y: number; href: string; project?: { id: string; top: number } };

export function rememberDestination(event: MouseEvent) {
  if (
    event.defaultPrevented ||
    event.button ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey
  )
    return;
  const link = event.target instanceof Element ? event.target.closest('a') : null;
  if (!link || link.target === '_blank' || link.hasAttribute('download')) return;
  const url = new URL(link.href, location.href);
  if (url.origin !== location.origin) return;
  const index = url.pathname === '/work/';
  if (!index && !storyAtLocation(url)) return;
  const bookmark: Bookmark = { y: scrollY, href: link.href };
  if (index) {
    const id = location.hash.slice(1);
    const bounds =
      projectArrivalAnchors.includes(id) && document.getElementById(id)?.getBoundingClientRect();
    if (bounds && bounds.bottom > 0 && bounds.top < innerHeight)
      bookmark.project = { id, top: bounds.top };
  }
  history.replaceState({ ...history.state, portfolioCaseReturn: bookmark }, '');
}

export function restoreDestination() {
  const bookmark: Bookmark | undefined = history.state?.portfolioCaseReturn;
  if (!bookmark || !Number.isFinite(bookmark.y)) return false;
  const { project } = bookmark;
  const scene =
    project && location.hash === '#' + project.id && document.getElementById(project.id);
  // A project can move when the sections above it reflow on a history navigation.
  const top = scene ? scrollY + scene.getBoundingClientRect().top - project.top : bookmark.y;
  window.scrollTo({ top, behavior: 'instant' });
  const destination = new URL(bookmark.href, location.href);
  if (destination.pathname === '/work/') return true;
  const links = Array.from(document.querySelectorAll<HTMLAnchorElement>('main a'));
  const sameCase = (link: HTMLAnchorElement) =>
    link.pathname === destination.pathname &&
    new URL(link.href).searchParams.get('story') === destination.searchParams.get('story');
  const trigger = links.find((link) => link.href === bookmark.href) ?? links.find(sameCase);
  trigger?.focus({ preventScroll: true });
  return true;
}
