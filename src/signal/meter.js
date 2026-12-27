// Optional local preview instrument. Count completed scene draws instead of idle display refreshes.
const stats = () => ({ n: 0, total: 0, worst: 0 });
function add(row, ms) {
  row.n++;
  row.total += ms;
  row.worst = Math.max(row.worst, ms);
}
const fps = (row) => (row.n ? Math.round((1000 * row.n) / row.total) : '–');
export function monitor(version) {
  const host = document.createElement('aside');
  host.setAttribute('aria-label', 'Playback monitor');
  const root = host.attachShadow({ mode: 'open' });
  root.innerHTML = `
    <style>
      :host{position:fixed;top:max(11px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);z-index:50;color:#fff9ee;font:13px/1.5 -apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif;pointer-events:none}
      details{width:min(330px,94vw);text-align:center}
      summary,div{pointer-events:auto;background:#070f20f2;border:1px solid #a6c9ff42}
      summary{display:inline-block;list-style:none;border-radius:24px;padding:10px 14px;cursor:pointer;font:12px/18px ui-monospace,monospace}
      summary::-webkit-details-marker{display:none}
      div{margin-top:6px;border-radius:15px;padding:14px;text-align:left}
      table{width:100%;font-variant-numeric:tabular-nums;border-collapse:collapse}
      th,td{padding:5px 0;text-align:right;border-bottom:1px solid #ffffff1a;font-weight:500}
      th:first-child{text-align:left}
      thead,small{color:#b9cce7}
      small{display:block;font-size:12px;margin:10px 0}
      button{background:none;color:inherit;border:none;padding:9px 0;text-decoration:underline;font:inherit;cursor:pointer}
    </style>
    <details>
      <summary title="Show frame timings"></summary>
      <div><strong>First frame — <span>waiting</span></strong>
      <table><thead><tr><th>Motion</th><th>Avg fps</th><th>Max gap</th></tr></thead>
      <tbody></tbody></table>
      <small>Watch two loops, then scroll steadily from Garage to Contact. A smaller gap means less time between frames. Measurements stay on this device.</small>
      <button type="button">Done</button></div>
    </details>`;
  const q = (selector) => root.querySelector(selector);
  const names = ['First loop', 'Second loop', 'Garage → Contact'];
  q('tbody').innerHTML = names
    .map((name) => '<tr><th>' + name + '</th><td>–</td><td>–</td></tr>')
    .join('');
  const rows = names.map(stats);
  const cells = root.querySelectorAll('td');
  document.body.append(host);
  const chip = q('summary');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  function status() {
    chip.textContent = version + (motion.matches ? ' · Reduced motion' : ' · Loading');
  }
  status();
  motion.addEventListener('change', status);
  q('button').onclick = () => {
    q('details').open = false;
    chip.focus({ preventScroll: true });
  };
  let loop = 0,
    clock = 0,
    last = 0,
    kind = '',
    lastTravel = 0,
    start = 0,
    next = 0,
    idle = 0;
  function stop() {
    kind = '';
    cancelAnimationFrame(idle);
  }
  document.addEventListener('visibilitychange', stop);
  function update(label) {
    const text = version + ' · ' + label;
    if (chip.textContent !== text) chip.textContent = text;
    rows.forEach((row, i) => {
      if (!row.n) return;
      const speed = String(fps(row));
      const gap = Math.round(row.worst) + ' ms';
      if (cells[2 * i].textContent !== speed) cells[2 * i].textContent = speed;
      if (cells[2 * i + 1].textContent !== gap) cells[2 * i + 1].textContent = gap;
    });
  }
  return (hero, moving, filmTime, travel) => {
    const now = performance.now();
    if (hero && !start && moving) {
      start = now;
      q('span').textContent = (start / 1000).toFixed(2) + ' s';
    }
    const current = hero ? 'film' : 'water';
    const changed = hero ? moving : travel !== lastTravel;
    lastTravel = travel;
    if (!changed) {
      if (kind || !hero) update(hero ? 'Results' : 'Garage');
      stop();
      return;
    }
    const row = hero ? (loop < 2 ? rows[loop] : null) : rows[2];
    if (row && current === kind && now > last) add(row, now - last);
    const cut = hero && kind === 'film' && filmTime < clock;
    if (cut) loop++;
    kind = current;
    clock = filmTime;
    last = now;
    // A pause in user input must not be counted as a slow camera frame.
    cancelAnimationFrame(idle);
    if (!hero)
      idle = requestAnimationFrame(() => {
        idle = requestAnimationFrame(() => {
          kind = '';
          update(fps(rows[2]) + ' fps');
        });
      });
    if (now >= next || cut || travel === 1) {
      next = now + 400;
      const group = hero ? rows[Math.min(loop, 1)] : rows[2];
      update(hero && loop >= 2 ? 'Results' : fps(group) + ' fps');
    }
  };
}
