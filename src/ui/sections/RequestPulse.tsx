import { useLayoutEffect, useRef } from 'react';
import { createRequestPrint } from './requestPrint';
import { connectRequestHandoff } from './requestHandoff';

export function RequestPulse() {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const canvas = ref.current!;
    const print = createRequestPrint(canvas);
    if (!print) return;
    const owner = canvas.closest('figure')!;
    owner.dataset.printReady = 'true';
    let firstInTransit = false;
    const draw = () => print.paint(Number(owner.dataset.pulse || 0), firstInTransit);
    const disconnectHandoff = connectRequestHandoff(canvas, (inTransit) => {
      if (inTransit === firstInTransit) return;
      firstInTransit = inTransit;
      draw();
    });
    const resize = () => {
      print.resize();
      draw();
    };
    owner.addEventListener('pulse-position', draw);
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();
    return () => {
      disconnectHandoff();
      delete owner.dataset.printReady;
      observer.disconnect();
      owner.removeEventListener('pulse-position', draw);
    };
  }, []);
  return <canvas ref={ref} className="request-pulse" aria-hidden="true" />;
}
