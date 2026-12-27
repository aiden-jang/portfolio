import { kamchatkaExample as quake } from '../../data/kamchatkaExample';
export function reportTable() {
  const rows: [string, (source: (typeof quake.sources)[number]) => string][] = [
    ['Origin · UTC', (item) => item.origin.slice(11, -1)],
    ['Magnitude', (item) => item.magnitude + ' ' + item.scale],
    ['Depth', (item) => item.depthKm.toFixed(1) + ' km'],
  ];
  return `<table class="project-log">
    <caption class="project-loghead">M5.8 &nbsp; / &nbsp; Recorded reports</caption>
    <thead><tr><td></td>${quake.sources.map((s) => `<th scope="col">${s.name}</th>`).join('')}</tr></thead>
    <tbody>${rows.map(([title, value]) => `<tr><th scope="row">${title}</th>${quake.sources.map((s) => `<td>${value(s)}</td>`).join('')}</tr>`).join('')}</tbody>
  </table>
  <details><summary>Coordinates and report IDs<span aria-hidden="true"></span></summary>
    <div class="project-coords">${quake.sources.map((s) => `<p>${s.name} &nbsp; · &nbsp; ${s.reportId}<br>${s.lat}° N &nbsp; ${s.lon}° E</p>`).join('')}</div>
  </details>`;
}
