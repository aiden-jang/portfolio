// Resize only on a hard cut. A single stall, a resize or a scroll gesture
// shouldn't spend the rest of the film at a smaller buffer size.
export function playbackScale() {
  const levels = [1, 0.83, 0.7];
  let level = 0;
  let count = 0,
    elapsed = 0,
    misses = 0;
  let stable = 0,
    retry = 2,
    trial = 0;

  return (dt, cut) => {
    if (!dt || dt > 900) {
      count = elapsed = misses = stable = trial = 0;
      retry = 2;
    } else if (!cut) {
      // Skip the cut itself and cap outliers from unrelated main thread work.
      count++;
      elapsed += Math.min(dt, 125);
      if (dt > 40) misses++;
    } else {
      if (count >= 8 && elapsed >= 640) {
        const mean = elapsed / count;
        const late = misses / count;
        // When GPU pressure is moderate, shrinking below the middle size
        // costs detail without reliably improving cadence. Give the last
        // step down and its recovery their own thresholds.
        const overloaded = level === 0 ? mean > 40 && late > 0.32 : mean > 51 && late > 0.5;
        const settled = level === 2 ? mean < 45.5 && late < 0.55 : mean < 36.5 && late < 0.15;
        if (overloaded) {
          if (trial) retry = Math.min(12, retry * 2);
          level = Math.min(level + (mean > 61 ? 2 : 1), levels.length - 1);
          trial = stable = 0;
        } else {
          if (trial && --trial === 0) retry = 2;
          stable = settled ? stable + 1 : 0;
          // Wait longer between probes if the previous increase was too much.
          if (level && stable >= retry) {
            level--;
            stable = 0;
            trial = 2;
          }
        }
      } else stable = 0;
      count = elapsed = misses = 0;
    }
    return levels[level];
  };
}
