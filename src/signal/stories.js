const reader = document.querySelector('#story');
const still = matchMedia('(prefers-reduced-motion: reduce)');
let project, pending, homeTitle;
export function prepareStory() {
  pending ??= import('./projects/view.js')
    .then((module) => {
      project = module;
    })
    .catch(() => {
      pending = null;
    });
  return pending;
}
for (const link of document.querySelectorAll('[data-story]')) {
  for (const type of ['pointerenter', 'pointerdown', 'focus'])
    link.addEventListener(type, prepareStory, { once: true, passive: true });
}
export function readStory(key, fromHome) {
  if (!project) {
    location.replace('/cases/' + key + '/' + location.search);
    return;
  }
  homeTitle = document.title;
  project.renderProject(reader, key, fromHome);
}
export async function closeStory() {
  if (!reader.open) return;
  project.reflectSelection(reader);
  if (!still.matches) {
    const animation = reader.animate(
      [{ clipPath: 'inset(0 0 0 0)' }, { clipPath: 'inset(0 0 0 100%)' }],
      { duration: 310, easing: 'cubic-bezier(.54,.05,.3,1)' },
    );
    await animation.finished.catch(() => {});
  }
  reader.close();
  reader.replaceChildren();
  document.title = homeTitle;
}
