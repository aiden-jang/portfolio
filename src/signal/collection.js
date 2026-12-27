import { reduced } from './opening.js';
import { pauseForLayer } from './cinema.js';
import './collection.css';

const dialog = document.querySelector('#allProjects');
const body = dialog.querySelector('#collection-body');
const tabs = [...dialog.querySelectorAll('[data-collection]')];
const projects = document.querySelector('.indexLink');
const engineering = document.querySelector('.engineering-link');
const labels = { projects: 'All projects', engineering: 'Engineering work', about: 'About' };
const close = dialog.querySelector('.collection-close');
let pending, loaded, current, opener, departure;
function load() {
  pending ??= import('./collectionRoot').catch(() => {
    pending = null;
    return null;
  });
  return pending;
}

async function dismiss() {
  if (!dialog.open || departure) return;
  current = null;
  if (!reduced.matches) {
    const animation = dialog.animate(
      [{ opacity: 1 }, { opacity: 0, transform: 'translateY(8px)' }],
      { duration: 185, easing: 'ease-in' },
    );
    departure = animation;
    await animation.finished.catch(() => {});
    if (departure !== animation) return;
    departure = null;
  }
  dialog.close();
  loaded?.clear();
  pauseForLayer(false);
  opener?.focus({ preventScroll: true });
  opener = null;
}
function route() {
  const match =
    location.pathname === '/' || location.pathname === '/index.html'
      ? /^#(projects|engineering|about)(?:\/[\w-]+)?$/.exec(location.hash)
      : null;
  return match?.[1];
}

async function sync() {
  const section = route();
  if (!section) {
    dismiss();
    return;
  }
  departure?.cancel();
  departure = null;
  if (section === current) return;
  current = section;
  opener ??= (history.state?.collectionFrom || section) === 'engineering' ? engineering : projects;
  dialog.setAttribute('aria-label', labels[section]);
  for (const tab of tabs)
    tab.setAttribute('aria-pressed', String(tab.dataset.collection === section));
  if (!dialog.open) {
    pauseForLayer(true);
    dialog.showModal();
  }
  dialog.scrollTop = 0;
  body.setAttribute('aria-busy', 'true');
  const page = await load();
  if (current !== section) return;
  body.removeAttribute('aria-busy');
  if (page) {
    loaded = page;
    page.display(body, section);
  } else {
    body.innerHTML =
      '<p role="alert">This view couldn’t load. <a href="/work/?links">Browse the links</a></p>';
  }
}

function enter(section, origin) {
  if (dialog.open) return;
  opener = origin;
  history.pushState({ collectionFrom: section }, '', '/#' + section);
  sync();
}
function exit() {
  if (departure) return;
  if (history.state?.collectionFrom) {
    history.back();
    return;
  }
  // A copied link has no previous Signal entry. Stay on its underlying chapter.
  const rest = { ...history.state };
  delete rest.workIndexPlace;
  history.replaceState(rest, '', opener === engineering ? '/#experience' : '/?start=work');
  dismiss();
}
for (const [control, section] of [
  [projects, 'projects'],
  [engineering, 'engineering'],
]) {
  control.addEventListener('click', () => enter(section, control));
  for (const type of ['pointerenter', 'focus', 'touchstart']) {
    control.addEventListener(type, load, { once: true, passive: true });
  }
}
for (const tab of tabs)
  tab.onclick = () => {
    const section = tab.dataset.collection;
    if (section === current) return;
    const rest = { ...history.state };
    delete rest.workIndexPlace;
    history.replaceState(rest, '', '/#' + section);
    sync();
  };
close.onclick = exit;
dialog.oncancel = (event) => {
  event.preventDefault();
  exit();
};
addEventListener('popstate', sync);
addEventListener('pageshow', sync);
sync();
