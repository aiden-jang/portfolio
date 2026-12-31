const trails = new Map();
const svg = 'http://www.w3.org/2000/svg';

// Group 120 traces into five draw calls. Each has the same entry tangent
// and arrives at the same socket. A moving band runs across all of them.
export function prepare(stream, metric, lead, exit, coord) {
  const paths = new Array(5).fill('');
  for (let n = 0; n < 120; n++) {
    const t = (n / 119) * 2 - 1;
    const y = coord(130 + 122 * t * (0.76 + 0.24 * t * t));
    paths[n % 5] += 'M0 130C59 130 98 ' + y + ' 198 ' + y + 'C329 ' + y + ' 363 130 475 130';
  }
  const defs = document.querySelector('#connections defs');
  const gradient = document.createElementNS(svg, 'linearGradient');
  gradient.id = 'requestGlow';
  gradient.setAttribute('gradientUnits', 'userSpaceOnUse');
  gradient.setAttribute('x1', '-130');
  gradient.setAttribute('x2', '-1');
  for (const [offset, color, alpha] of [
    [0, '#ff6448', 0.64],
    [0.54, '#ff754d', 0.82],
    [0.93, '#ffcf97', 1],
    [1, '#ff8661', 0],
  ]) {
    const stop = document.createElementNS(svg, 'stop');
    stop.setAttribute('offset', offset);
    stop.setAttribute('stop-color', color);
    stop.setAttribute('stop-opacity', alpha);
    gradient.append(stop);
  }
  defs.append(gradient);
  for (const path of [lead, exit]) {
    const trail = document.createElementNS(svg, 'linearGradient');
    trail.id = path.id + 'Light';
    trail.setAttribute('gradientUnits', 'userSpaceOnUse');
    for (const [offset, color, alpha] of [
      [0, '#ff7654', path === lead ? 1 : 0],
      [0.68, '#ff6848', 0.85],
      [1, '#ffb781', 1],
    ]) {
      const stop = document.createElementNS(svg, 'stop');
      stop.setAttribute('offset', offset);
      stop.setAttribute('stop-color', color);
      stop.setAttribute('stop-opacity', alpha);
      trail.append(stop);
    }
    defs.append(trail);
    path.setAttribute('stroke', 'url(#' + trail.id + ')');
    trails.set(path, trail);
  }

  stream.replaceChildren();
  stream.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < paths.length; i++) {
    const path = document.createElementNS(svg, 'path');
    path.setAttribute('d', paths[i]);
    path.setAttribute('stroke-width', [0.86, 0.54, 0.73, 0.56, 0.81][i]);
    path.setAttribute('opacity', [0.65, 0.42, 0.5, 0.28, 0.49][i]);
    stream.append(path);
  }
  const output = document.createElementNS(svg, 'line');
  for (const [name, value] of Object.entries({
    x1: 475,
    x2: 600,
    y1: 130,
    y2: 130,
    stroke: '#ff8562',
    'stroke-width': 1.15,
  }))
    output.setAttribute(name, value);
  stream.append(output);
  const point = document.createElementNS(svg, 'circle');
  point.setAttribute('cx', 475);
  point.setAttribute('cy', 130);
  point.setAttribute('r', 3.8);
  point.setAttribute('fill', '#ffaf7e');
  stream.append(point);
  const headline = metric.querySelector('h2');
  headline.setAttribute('aria-label', 'From 120 API calls to one request');
  return { glow: gradient, trails };
}
