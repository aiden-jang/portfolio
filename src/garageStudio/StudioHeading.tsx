import { StudioCarMenu } from '../garageStudy/StudyControls';
import { useCompactStudio } from './useCompactStudio';
import type { ReactNode, RefObject } from 'react';
import { CARS } from '../config';
import { CarLoadMeter } from '../ui/CarLoadMeter';
import { useSlowCarLoad } from '../ui/useSlowCarLoad';
import { ControlIcon } from '../ui/ControlIcon';
import { StudioShortcuts } from './StudioShortcuts';

type Props = {
  title: string;
  views: ReactNode;
  waiting: boolean;
  car: string;
  incoming?: number;
  leadWithCar: boolean;
  exit: RefObject<HTMLButtonElement>;
  onExit: () => void;
};

function carName(car: string) {
  const split = car.startsWith('Red Bull ') ? 'Red Bull'.length : car.indexOf(' ');
  if (split === -1) return car;
  return (
    <>
      {car.slice(0, split)} <span>{car.slice(split + 1)}</span>
    </>
  );
}

export function StudioHeading({
  title,
  views,
  waiting,
  car,
  incoming,
  leadWithCar,
  exit,
  onExit,
}: Props) {
  const compact = useCompactStudio();
  const loading = useSlowCarLoad(incoming !== undefined, incoming);
  return (
    <>
      <header className="garage-studio-header">
        <button ref={exit} type="button" className="studio-return" onClick={onExit}>
          <ControlIcon name="arrow" /> Back to portfolio
        </button>
        {views}
        <StudioShortcuts />
      </header>
      <div className="garage-studio-title">
        <h2 className="studio-original-title">{leadWithCar ? carName(car) : title}</h2>
        {!views && !leadWithCar && <p className="studio-original-title">{car}</p>}
        <h2 className="studio-compact-title">
          {leadWithCar ? carName(car.replaceAll('-', '\u2011')) : title}
        </h2>
        {!views && !leadWithCar && <p className="studio-compact-title">{car}</p>}
        {views && !leadWithCar && (
          <dl className="studio-measures" aria-label="Car lengths">
            <div>
              <dt>Ferrari F40</dt>
              <dd>4.36 m</dd>
            </div>
            <div>
              <dt>Red Bull RB16B</dt>
              <dd>≈ 5.64 m</dd>
            </div>
          </dl>
        )}
        <p className="studio-swap-name" role="status">
          {loading && incoming !== undefined && (
            <>
              <span>Loading {CARS[incoming].name}…</span>
              <CarLoadMeter index={incoming} />
            </>
          )}
        </p>
        {views && leadWithCar && !compact && <StudioCarMenu waiting={waiting} />}
      </div>
    </>
  );
}
