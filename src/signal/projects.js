import { kamchatkaExample } from '../data/kamchatkaExample';
import { section, reduced } from './opening.js';
import { progressiveLoading } from './pacing.js';
import { jump } from './chapters.js';
import { ease, mix } from './interpolation.js';
const one = (s) => document.querySelector(s);
const orbit = one('.works .orbit'),
  planet = one('.works .planet');
const [x, y] = [0.5, 0.24];
planet.dataset.px = x;
planet.dataset.py = y;
planet.style.setProperty('--x', x * 100 + '%');
planet.style.setProperty('--y', y * 100 + '%');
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
  if (section || reduced.matches || progressiveLoading) paint();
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
// Case-study history replays these controls with click(). Only play motion for user input.
function motion() {
  let frame;
  return (event, duration, render) => {
    cancelAnimationFrame(frame);
    if (!event.isTrusted || reduced.matches || !duration) return render(1);
    const start = performance.now();
    function tick() {
      const t = reduced.matches ? 1 : Math.min(1, (performance.now() - start) / duration);
      render(t);
      if (t < 1) frame = requestAnimationFrame(tick);
    }
    tick();
  };
}

const reportButtons = document.querySelectorAll('[data-report]');
const out = one('.sounding output span');
const announcement = one('.sounding [role=status]');
const needle = one('.depthGauge .needle');
const compare = motion();
function depth(km) {
  const value = km.toFixed(1);
  if (out.textContent !== value) out.textContent = value;
  needle.style.top = (km / 80) * 100 + '%';
}
depth(kamchatkaExample.sources[0].depthKm);
reportButtons.forEach((button, index) => {
  button.addEventListener('click', (event) => {
    if (button.getAttribute('aria-pressed') === 'true') return;
    reportButtons.forEach((b) => b.setAttribute('aria-pressed', String(b === button)));
    const start = Number(out.textContent);
    const { name, depthKm } = kamchatkaExample.sources[index];
    compare(event, 440, (t) => {
      depth(mix(start, depthKm, ease(t, 0, 1)));
      if (t === 1) announcement.textContent = name + ' reported depth ' + out.textContent + ' km';
    });
  });
});

export function wireEditor(editor, invalidate, repaint) {
  const mark = editor.querySelector('mark');
  const edit = mark.textContent;
  const button = editor.querySelector('.undo');
  const status = editor.querySelector('.status > span');
  const badge = editor.querySelector('.edt');
  const caret = editor.querySelector('.caret');
  const update = motion();
  let blink;
  button.addEventListener('click', (event) => {
    // Commit the selection immediately so opening a case mid-edit carries the correct state.
    const undo = editor.classList.toggle('restored');
    button.querySelector('span').textContent = undo ? 'Redo edit' : 'Undo edit';
    status.textContent = '';
    const from = mark.textContent.length;
    const to = undo ? 0 : edit.length;
    blink?.cancel();
    editor.classList.add('editing');
    update(event, Math.abs(to - from) * 38, (t) => {
      const length = Math.round(mix(from, to, t));
      if (length !== mark.textContent.length) {
        mark.textContent = edit.slice(0, length);
        if (t < 1) repaint();
      }
      if (t < 1) return;
      editor.classList.remove('editing');
      badge.textContent = undo ? 'Restored' : 'Agent edit';
      status.textContent = undo ? 'Agent notified' : '';
      if (event.isTrusted && !reduced.matches) {
        blink = caret.animate(
          [{ opacity: 1, easing: 'step-end' }, { opacity: 0 }, { opacity: 0 }],
          { duration: 780, iterations: 2 },
        );
      }
      invalidate();
    });
  });
}

for (const button of document.querySelectorAll('[data-project]')) {
  button.onclick = () => jump(button.dataset.project);
}
