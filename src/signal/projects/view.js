import { kamchatkaExample as quake, depthGap } from '../../data/kamchatkaExample';
import { ids, names, projectMarkup } from './markup';
import { stars, fibers } from './drawing.js';
import { rememberReading, restoreReading } from './reading.js';
import { enter, startPosition } from './motion.js';
import './overview.css';
import './sizes.css';
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const switches = [
  ['agency', 'EMSC'],
  ['edit', 'restored'],
  ['mode', 'batched'],
];
function address(i, v, path) {
  const url = new URL(path, location.href);
  const [name, value] = switches[i];
  if (v) url.searchParams.set(name, value);
  else url.searchParams.delete(name);
  return url.pathname + url.search + url.hash;
}
function homeSelection(i) {
  return i === 0
    ? document.querySelector('[data-report="1"]')?.getAttribute('aria-pressed') === 'true'
    : i === 1 && !!document.querySelector('.source .editor.restored');
}
export function reflectSelection(root) {
  const i = ids.indexOf(root.dataset.case),
    v = root.dataset.variant === 'b';
  if (i === 2 || homeSelection(i) === v) return;
  document.querySelector(i === 0 ? '[data-report="' + +v + '"]' : '.source [data-undo]')?.click();
}
export function renderProject(root, key, fromHome = false) {
  const i = ids.indexOf(key);
  if (i < 0) throw new Error('Unknown project');
  const modal = root instanceof HTMLDialogElement;
  const from = fromHome && !reduced.matches ? startPosition(i) : null;
  const [name, value] = switches[i];
  let variant = fromHome
    ? homeSelection(i)
    : new URLSearchParams(location.search).get(name) === value;
  if (fromHome) history.replaceState(history.state, '', address(i, variant, location.href));
  const $ = (s) => root.querySelector(s),
    $$ = (s) => Array.from(root.querySelectorAll(s));
  root.classList.add('project-view');
  root.dataset.case = key;
  document.title = names[i] + ' · Aiden Jang';
  if (modal) root.innerHTML = projectMarkup(i);
  for (const button of $$('.project-controls button')) button.disabled = false;
  function update(v, save = true) {
    variant = v;
    root.dataset.variant = v ? 'b' : 'a';
    if (i !== 2) $('.project-full').href = address(i, v, '/cases/' + ids[i] + '/');
    if (i === 0) {
      for (const [n, b] of $$('.project-depth button').entries())
        b.setAttribute('aria-pressed', String(n === +v));
      $('.project-sr').textContent =
        quake.sources[+v].name +
        ', ' +
        quake.sources[+v].depthKm.toFixed(1) +
        ' km. The two estimates differ by ' +
        depthGap +
        ' km.';
    } else if (i === 1) {
      $('.project-status').textContent = v ? 'Restored' : 'Agent edit';
      $('.project-code mark').setAttribute('aria-hidden', String(v));
      $('.project-feedback').textContent = v ? 'Agent notified · edit_reverted' : 'Snapshot saved';
      $('.project-do span').textContent = v ? 'Replay edit' : 'Undo edit';
    } else {
      $('.project-meter span').textContent = v ? '1 request' : '';
      $('.project-sr').textContent = v
        ? 'Batched. One request returns all 120 line items.'
        : '120 separate requests for 120 line items.';
      $('.project-do span').textContent = v ? 'Show individual requests' : 'Batch requests';
    }
    if (save) {
      history.replaceState(history.state, '', address(i, v, location.href));
      if (!reduced.matches) {
        if (i !== 0)
          $(i === 1 ? '.project-agent' : '.project-meter').animate(
            [
              { opacity: 0.12, transform: 'translateY(4px)' },
              { opacity: 1, transform: 'none' },
            ],
            { duration: 330, easing: 'ease-out' },
          );
        else
          $('.project-pin').animate(
            [{ transform: 'scale(1)' }, { transform: 'scale(1.38)' }, { transform: 'scale(1)' }],
            { duration: 560, easing: 'ease-out' },
          );
      }
    }
  }

  update(variant, false);
  for (const b of $$('.project-depth button'))
    b.onclick = () => {
      const v = b.dataset.source === '1';
      if (v !== variant) update(v);
    };
  if ($('.project-do')) $('.project-do').onclick = () => update(!variant);
  $('.project-scroll').onclick = (event) => {
    event.preventDefault();
    const el = $('#method');
    el.focus({ preventScroll: true });
    (modal ? root : window).scrollBy({
      top: el.getBoundingClientRect().top,
      behavior: reduced.matches ? 'instant' : 'smooth',
    });
  };
  if (modal) {
    for (const a of $$('.project-return'))
      a.onclick = (e) => {
        if (e.button || e.metaKey || e.shiftKey || e.ctrlKey || e.altKey) return;
        e.preventDefault();
        history.back();
      };
    $('.project-contact').href = '/?start=contact';
    root.showModal();
    root.scrollTop = 0;
    $('#storyTitle').focus({ preventScroll: true });
  }
  stars($('.project-stars'), innerWidth < 720);
  if (i === 2) {
    if (fibers($('.project-loose'), false)) $('.project-first')?.remove();
    fibers($('.project-one'), true);
  }
  for (const c of $$('.project-tail')) fibers(c, false);
  rememberReading(root);
  if (!restoreReading(root)) enter(root, i, from);
}
