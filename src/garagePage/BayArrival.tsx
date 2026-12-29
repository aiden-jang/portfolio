import { useEffect, useState } from 'react';
import { GarageArrivalPoster } from '../garageStudio/GarageArrivalPoster';
import { useAppStore } from '../store';
import { useGarageStudy } from '../garageStudy/state';
import { prefersReducedMotion } from '../hooks/reducedMotion';

export function BayArrival({ id, initial }: { id: number; initial: boolean }) {
  const [cover, setCover] = useState(initial);
  const theme = useAppStore((s) => s.themeName);
  const look = useGarageStudy((s) => s.look);
  useEffect(() => {
    if (initial || !cover) return;
    const timeout = window.setTimeout(() => setCover(false), prefersReducedMotion() ? 0 : 620);
    return () => window.clearTimeout(timeout);
  }, [cover, initial]);
  if (!cover) return null;
  const shot = new URLSearchParams(location.search);
  const matched =
    [0, 1, 18, 20].includes(id) &&
    theme === 'blue' &&
    (!look || look === 'night') &&
    (!shot.has('paint') || shot.get('paint') === 'original') &&
    !['yaw', 'zoom', 'pitch', 'camera', 'part'].some((key) => shot.has(key));
  return (
    <div className="bay-loading" data-show={initial} aria-hidden="true">
      {matched && <GarageArrivalPoster car={id} />}
    </div>
  );
}
