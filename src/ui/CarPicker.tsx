import { useRef, useState } from 'react';
import { CARS, DEFAULT_CAR_INDEX } from '../config';
import { useAppStore } from '../store';
import { ControlIcon } from './ControlIcon';
import { CarBrowser } from './CarBrowser';
import './car-picker.css';

export function CarPicker({ mobile = false }: { mobile?: boolean }) {
  const index = useAppStore((state) => state.carIndex);
  const loading = useAppStore((state) => state.isCarLoading);
  const previous = useAppStore((state) => state.prevCar);
  const next = useAppStore((state) => state.cycleCar);
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const car = CARS[index];
  const step = (direction: -1 | 1) => {
    if (!loading) (direction === -1 ? previous : next)();
  };
  return (
    <div
      className={`car-choice ${mobile ? 'car-choice-mobile' : 'car-choice-desktop'}`}
      role="group"
      aria-label="Car selection"
    >
      <button
        type="button"
        className="car-step"
        aria-label="Previous car"
        aria-disabled={loading}
        onClick={() => step(-1)}
      >
        <ControlIcon name="arrow" />
      </button>
      <button
        ref={trigger}
        type="button"
        className="car-browse-trigger"
        title="Browse cars"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-busy={loading}
        aria-label={`Browse cars. ${car.name}, ${car.code}`}
        onClick={() => setOpen(true)}
      >
        <span>{index === DEFAULT_CAR_INDEX ? 'Corvette C8.R' : car.name}</span>
        <small>{loading ? 'Loading…' : index === DEFAULT_CAR_INDEX ? 'Chevrolet' : car.code}</small>
      </button>
      <button
        type="button"
        className="car-step"
        aria-label="Next car"
        aria-disabled={loading}
        onClick={() => step(1)}
      >
        <ControlIcon name="arrow" />
      </button>
      <span className="car-choice-status" role="status">
        {loading ? `Loading ${car.name}…` : ''}
      </span>
      {open && <CarBrowser onClose={() => setOpen(false)} returnFocus={trigger.current} />}
    </div>
  );
}
