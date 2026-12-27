import { offset } from '../src/signal/projects/strand';

// Sample the canvas curves at build time so a cold link has artwork before scripts arrive.
export function requestFrame() {
  const paths = Array.from({ length: 60 }, (_, i) => {
    const t = (i / 59) * 2 - 1;
    return (
      'M' +
      Array.from({ length: 22 }, (_, n) =>
        [n * 55, Math.round(480 + offset(n / 21, t))].join(','),
      ).join(' ')
    );
  }).join('');
  return `<svg class="project-first" viewBox="0 0 1500 960" preserveAspectRatio="none" aria-hidden="true">
  <defs>
    <linearGradient id="flow-light"><stop stop-color="#909fff"/><stop offset=".6" stop-color="#ff5e31"/><stop offset=".9" stop-color="#ff7a3b"/><stop offset="1" stop-color="#ffcea4"/></linearGradient>
    <radialGradient id="flow-glow"><stop stop-color="#fff9dd"/><stop offset=".055" stop-color="#ffb947"/><stop offset=".23" stop-color="#ff430f" stop-opacity=".7"/><stop offset="1" stop-color="#ff350c" stop-opacity="0"/></radialGradient>
  </defs>
  <path d="${paths}" fill="none" stroke="url(#flow-light)" stroke-width="1.8" opacity=".55"/>
  <path d="M1155 480h345" stroke="#ff774e" stroke-width="3" opacity=".54"/>
  <circle cx="1155" cy="480" r="135" fill="url(#flow-glow)"/>
  <circle cx="1155" cy="480" r="9" fill="#fffada"/>
 </svg>`;
}
