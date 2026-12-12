import { forwardRef, type ComponentPropsWithoutRef } from 'react';
import type { PhotoShape } from '../../garageStudio/state';
import './photo-controls.css';

const icons = {
  back: 'M20 12H4m7-7-7 7 7 7',
  down: 'm5 9 7 7 7-7',
  view: 'M8 4H4v4m12-4h4v4M4 16v4h4m8 0h4v-4M15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0',
  center: 'M3 12h18M12 3v18M7 5h10q2 0 2 2v10q0 2-2 2H7q-2 0-2-2V7q0-2 2-2Z',
  save: 'M12 3v12m-5-5 5 5 5-5M4 15v4q0 1 1 1h14q1 0 1-1v-4',
  share: 'M12 15V3m-5 5 5-5 5 5M5 11v9h14v-9',
  minus: 'M5 12h14',
  plus: 'M5 12h14M12 5v14',
};

export function PhotoIcon({ name }: { name: keyof typeof icons }) {
  return (
    <svg className="photo-icon" viewBox="0 0 24 24" aria-hidden="true">
      <path d={icons[name]} />
    </svg>
  );
}

export const PhotoShutter = forwardRef<HTMLButtonElement, ComponentPropsWithoutRef<'button'>>(
  function PhotoShutter({ className = '', ...props }, ref) {
    return <button ref={ref} type="button" className={`photo-shutter ${className}`} {...props} />;
  },
);

type RatioProps = {
  shape: PhotoShape;
  onShape: (shape: PhotoShape) => void;
  disabled?: boolean;
  landscapeLabel?: string;
};

export function PhotoRatios({
  shape,
  onShape,
  disabled,
  landscapeLabel = 'Landscape 16:9',
}: RatioProps) {
  return (
    <div className="photo-ratios" role="group" aria-label="Photo format">
      {(['portrait', 'landscape'] as const).map((option) => (
        <button
          key={option}
          type="button"
          disabled={disabled}
          aria-label={option === 'portrait' ? 'Portrait 4:5' : landscapeLabel}
          aria-pressed={shape === option}
          onClick={() => onShape(option)}
        >
          {option === 'portrait' ? '4:5' : '16:9'}
        </button>
      ))}
    </div>
  );
}
