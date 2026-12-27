// The overhead and head-on angles use the same camera rig.
const shots = [
  ['rooftop', 0, 2200],
  ['lights', 1, 1800],
  ['overhead', 1, 1600],
  ['front', 2, 1800],
  ['wing', 3, 1400],
  ['taillight', 4, 1600],
];
export function timeline() {
  const sequence = [];
  let duration = 0;
  for (const [name, id, length] of shots) {
    sequence.push({ name, id, start: duration, end: duration + length });
    duration += length;
  }
  const at = (time) => sequence.find((cut) => time < cut.end) || sequence[0];
  function advance(time, dt) {
    // Skip dropped frames, but never lose a whole angle to a cold GPU.
    const current = at(time);
    if (time + dt < current.end) return time + dt;
    const next = at(current.end % duration);
    const late = time + dt - current.end;
    return next.start + (late > (next.end - next.start) * 0.54 ? 0 : late);
  }
  return { sequence, duration, advance, at };
}
