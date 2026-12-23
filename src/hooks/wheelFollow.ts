// Smooth wheel notches in the artwork only. Never cancel input or move the document.
export function createWheelFollow() {
  const duration = 72;
  let lastWheel = -Infinity;
  let previousStep = Infinity;
  let lastNotch = 0;
  let shown = 0;
  let braking = false;
  let tick = -Infinity;
  let start = -Infinity;
  let lag = 0;
  let goal: number | undefined;
  return {
    wheel(event: WheelEvent, now: number) {
      const step = Math.abs(event.deltaY);
      const vertical = !event.ctrlKey && step > Math.abs(event.deltaX);
      // A continuous pixel gesture can grow past 40px while accelerating.
      const isolated = now - lastWheel > 88 || step > 6 * previousStep;
      const discrete = event.deltaMode !== 0 || (step >= 40 && (isolated || step === lastNotch));
      lastNotch = vertical && discrete ? step : 0;
      previousStep = vertical ? step : Infinity;
      tick = vertical && discrete ? now : -Infinity;
      lastWheel = now;
    },
    sample(target: number, now: number, enabled = true) {
      const jump = target - (goal ?? target);
      goal = target;
      const distance = Math.abs(jump);
      const reversing = jump * lag < 0;
      if (!enabled || distance > 320) {
        lag = 0;
      } else if (reversing && (target - shown) * lag > 0) {
        // If the new target is still ahead of the artwork, dropping all lag
        // would send it the wrong way on the first frame of the reversal.
        if (now - start >= duration) lag = 0;
        else if (!braking) {
          braking = true;
          lag = target - shown;
          start = now;
        }
      } else if (distance >= 24 && now - tick <= 40) {
        // A fresh notch must not carry the unfinished distance of earlier notches.
        braking = false;
        lag = reversing ? target - shown : jump;
        start = Math.min(now - 8, tick);
      } else if (reversing) lag = 0;
      if (jump || !enabled) tick = -Infinity;
      // Fine motion advances the target without restarting the previous tick's deadline.
      const remaining = Math.max(0, 1 - (now - start) / duration);
      if (!remaining) lag = 0;
      shown = target - lag * remaining ** 2 * (braking ? 3 - 2 * remaining : 1);
      return shown;
    },
  };
}

export function followWheel(schedule: () => void) {
  const follow = createWheelFollow();
  const wheel = (event: WheelEvent) => follow.wheel(event, performance.now());
  window.addEventListener('wheel', wheel, { passive: true });
  return {
    read(position: number, enabled: boolean) {
      const shown = follow.sample(position, performance.now(), enabled);
      if (shown !== position) schedule();
      return shown;
    },
    dispose() {
      window.removeEventListener('wheel', wheel);
    },
  };
}
