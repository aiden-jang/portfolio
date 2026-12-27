import { kamchatkaExample } from '../data/kamchatkaExample';
import { section, reduced } from './opening.js';
import { progressive } from './pacing.js';
import { jump } from './chapters.js';
const one = (s) => document.querySelector(s);
const orbit = one('.works .orbit'),
  planet = one('.works .planet');
const [x, y] = [0.5, 0.24];
planet.dataset.px = x;
planet.dataset.py = y;
planet.style.setProperty('--x', x * 100 + '%');
planet.style.setProperty('--y', y * 100 + '%');
const projects = one('#allProjects');
{
  const sky = document.createElement('canvas');
  sky.className = 'dust';
  sky.setAttribute('aria-hidden', 'true');
  sky.width = 1650;
  sky.height = 940;
  const ctx = sky.getContext('2d');
  let seed = 370;
  const rnd = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  for (let i = 0; i < 1370; i++) {
    const x = rnd() * 1650,
      y = rnd() * 940,
      r = rnd() ** 6;
    ctx.beginPath();
    ctx.arc(x, y, 0.4 + r * 0.78, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(201,224,255,' + (0.11 + 0.58 * r) + ')';
    ctx.fill();
  }
  orbit.prepend(sky);
  const paint = () =>
    import('./globe.js')
      .then((m) => m.drawEarth(planet.querySelector('canvas')))
      .catch(() => planet.classList.add('fallback'));
  // The 950 ms fallback can land inside the first shot on a fast device.
  if (section || reduced.matches || progressive) paint();
  else {
    const prefetch = () => {
      removeEventListener('scroll', prefetch);
      clearTimeout(soon);
      paint();
    };
    const soon = setTimeout(prefetch, 950);
    addEventListener('scroll', prefetch, { passive: true, once: true });
  }
}
const reports = kamchatkaExample.sources.map((r) => [
  r.depthKm.toFixed(1),
  r.lat.toFixed(3) + '° N',
  r.lon.toFixed(3) + '° E',
]);
const reportButtons = document.querySelectorAll('[data-report]');
function reading(index) {
  const [depth, lat, lon] = reports[index];
  reportButtons.forEach((b, i) => b.setAttribute('aria-pressed', String(i === index)));
  one('.geo span').textContent = lat + '  ' + lon;
  const out = one('.sounding output span');
  out.textContent = depth;
  if (!reduced.matches) {
    out.animate(
      [
        { opacity: 0.2, transform: 'translateY(5px)' },
        { opacity: 1, transform: 'translateY(0)' },
      ],
      { duration: 400, easing: 'ease-out' },
    );
    one('.planet i:nth-child(4)').animate([{ opacity: 0.4 }, { opacity: 1 }], { duration: 420 });
  }
}
reportButtons.forEach((b, i) => b.addEventListener('click', () => reading(i)));
for (const button of document.querySelectorAll('[data-project]')) {
  button.onclick = () => jump(button.dataset.project);
}
one('.indexLink').onclick = () => {
  projects.querySelectorAll('img[data-src]').forEach((im) => {
    im.src = im.dataset.src;
    delete im.dataset.src;
  });
  projects.showModal();
  projects.scrollTop = 0;
};
projects.querySelectorAll('[data-jump]').forEach(
  (a) =>
    (a.onclick = (e) => {
      e.preventDefault();
      projects.close();
      jump(a.dataset.jump);
    }),
);
