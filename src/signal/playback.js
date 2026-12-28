import { reduced } from './opening.js';

const key = 'signal.motion';
const action = document.querySelector('.motionAction');
const toggle = document.querySelector('.motionSwitch');
const listeners = new Set();
let enabled = true;
try {
  enabled = localStorage.getItem(key) !== 'off';
} catch {
  // Storage may be blocked. The choice still works for this visit.
}

export let playing;
export function onPlaybackChange(listener) {
  listeners.add(listener);
}

function sync() {
  const next = enabled && !reduced.matches;
  if (next === playing) return;
  playing = next;
  action.textContent = playing ? 'Pause motion' : 'Resume motion';
  toggle.setAttribute('aria-checked', String(playing));
  for (const listener of listeners) listener();
}

function change() {
  if (reduced.matches) return;
  enabled = !enabled;
  sync();
  try {
    localStorage.setItem(key, enabled ? 'on' : 'off');
  } catch {
    // Keep the in-memory preference.
  }
}

action.onclick = toggle.onclick = change;
reduced.addEventListener('change', sync);
addEventListener('storage', (event) => {
  if (event.key !== key) return;
  enabled = event.newValue !== 'off';
  sync();
});
sync();

// Touch visitors use the menu. Keyboard focus reveals the action independently of this timer.
let idle;
function hide() {
  clearTimeout(idle);
  action.classList.remove('revealed');
}
addEventListener(
  'pointermove',
  (event) => {
    if (event.pointerType === 'touch' || reduced.matches) return;
    action.classList.add('revealed');
    clearTimeout(idle);
    idle = setTimeout(hide, 1900);
  },
  { passive: true },
);
document.documentElement.addEventListener('pointerleave', hide);
addEventListener('blur', hide);
