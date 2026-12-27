const reader = document.querySelector('#story');
const still = matchMedia('(prefers-reduced-motion: reduce)');
const ease = 'cubic-bezier(.2,.68,.22,1)';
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

// On larger screens each link has an adjacent proof. Keep the link as the only
// focus target and defer all imagery until the archive actually opens.
const archive = document.querySelector('#allProjects');
const desktop = matchMedia('(min-width: 940px) and (min-height: 530px)');
const originals = [
  '/projects/meanwhile-work-cover.webp',
  '/projects/iodine-work-cover.webp',
  '/projects/bloomnote-garden.jpg',
  '/projects/iguess.jpg',
  '/projects/scenes/mrrp-room-art-desktop.webp',
  '/projects/scenes/wherever-pizza.jpg',
  '/projects/owewell.jpg',
  '/projects/worth.jpg',
  '/projects/platform-hub.webp',
];
if (archive) {
  const links = Array.from(archive.querySelectorAll('a'));
  const proof = document.createElement('div');
  proof.className = 'projectProof';
  proof.setAttribute('aria-hidden', 'true');
  proof.innerHTML =
    '<div class="proofShot"></div><div class="proofLabel"><small></small><strong></strong></div><p></p>';
  archive.insertBefore(proof, links[0]);
  const shot = proof.querySelector('.proofShot');
  let current = -1,
    serial = 0;
  async function show(index) {
    if (!archive.open || !desktop.matches || current === index) return;
    current = index;
    const token = ++serial;
    const link = links[index];
    const img = new Image();
    img.alt = '';
    img.src = originals[index] || link.querySelector('img').src;
    links.forEach((item, i) => item.classList.toggle('pictured', i === index));
    try {
      await img.decode();
    } catch {
      img.src = link.querySelector('img').src;
    }
    if (token !== serial || !archive.open || !desktop.matches) return;
    shot.replaceChildren(img);
    for (const tag of ['small', 'strong', 'p']) {
      proof.querySelector(tag).textContent = link.querySelector(
        tag === 'p' ? 'span' : tag,
      ).textContent;
    }
    if (!still.matches)
      proof.animate(
        [
          { opacity: 0.45, transform: 'translateY(6px)' },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 285, easing: ease },
      );
  }
  links.forEach((link, index) => {
    link.addEventListener('focus', () => show(index));
    link.addEventListener('pointerenter', (e) => {
      if (e.pointerType !== 'touch') show(index);
    });
  });
  function reset() {
    ++serial;
    current = -1;
    if (archive.open) show(Math.max(0, links.indexOf(document.activeElement)));
  }
  new MutationObserver(reset).observe(archive, { attributes: true, attributeFilter: ['open'] });
  desktop.addEventListener('change', reset);
}
