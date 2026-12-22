// Smooth isolated wheel steps in the artwork only. Never cancel input or move the document.
export function createWheelFollow() {
  let lastWheel = -Infinity;
  let previousStep = Infinity;
  let tick = -Infinity;
  let start = -Infinity;
  let lag = 0;
  let goal: number | undefined;
  return {
    wheel(event: WheelEvent, now: number) {
      const step = Math.abs(event.deltaY);
      const vertical = !event.ctrlKey && step > Math.abs(event.deltaX);
      // A continuous pixel gesture can grow past 40px while accelerating.
      const isolated = now - lastWheel > 32 || step > 6 * previousStep;
      const discrete = event.deltaMode !== 0 || (step >= 40 && isolated);
      previousStep = vertical ? step : Infinity;
      tick = vertical && discrete ? now : -Infinity;
      lastWheel = now;
    },
    sample(target: number, now: number, enabled = true) {
      const jump = target - (goal ?? target);
      goal = target;
      const distance = Math.abs(jump);
      if (!enabled || distance > 320 || jump * lag < 0) {
        lag = 0;
      } else if (distance >= 24 && now - tick <= 40) {
        // A fresh notch must not carry the unfinished distance of earlier notches.
        lag = jump;
        start = Math.min(now - 8, tick);
      }
      if (jump || !enabled) tick = -Infinity;
      // Fine motion advances the target without restarting the previous tick's deadline.
      const remaining = Math.max(0, 1 - (now - start) / 72);
      if (!remaining) lag = 0;
      return target - lag * remaining ** 2;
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
