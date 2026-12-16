import { lowLight, LIGHTING_LABELS } from '../lighting';
import { useCallback, useState } from 'react';
import { DEFAULT_CAR_INDEX } from '../config';
import { useAppStore } from '../store';
import { AfterHoursPosterSources, AFTER_HOURS_POSTER } from './AfterHoursPosterSources';
import { CORVETTE_POSTER, StudioPosterSources, STUDIO_POSTER } from './StudioPosterSources';
import { ControlIcon } from './ControlIcon';
import './scene-fallback.css';

const angles = [
  { label: 'Front', file: null },
  { label: 'Profile', file: 'profile' },
  { label: 'Rear deck', file: 'rear-deck' },
];

function CorvettePhoto({ studio }: { studio: boolean }) {
  const label = useAppStore((state) => LIGHTING_LABELS[state.themeName]);
  const attach = useCallback(
    (photo: HTMLImageElement | null) => {
      if (photo) photo.src = studio ? CORVETTE_POSTER : AFTER_HOURS_POSTER;
    },
    [studio],
  );
  return (
    <picture className="scene-fallback-poster studio-media" data-after-hours={!studio || undefined}>
      {studio ? <StudioPosterSources corvette /> : <AfterHoursPosterSources />}
      <img ref={attach} width="1440" height="900" alt={`Chevrolet Corvette C8.R · ${label}`} />
    </picture>
  );
}

function F40Photo({ angle }: { angle: number }) {
  const selected = angles[angle];
  const alternative = selected.file ? `/showroom/fallback/desktop-${selected.file}.webp` : null;
  return (
    <picture className="scene-fallback-poster scene-fallback-f40">
      {selected.file ? (
        <source
          media="(max-width: 767px)"
          srcSet={`/showroom/fallback/phone-${selected.file}.webp`}
        />
      ) : (
        <StudioPosterSources />
      )}
      <img
        src={alternative ?? STUDIO_POSTER}
        width="1440"
        height="900"
        alt={`Ferrari F40 · ${selected.label}`}
      />
    </picture>
  );
}

export function SceneFallback() {
  const [galleryAngle, setGalleryAngle] = useState<number | null>(null);
  const intro = useAppStore((state) => state.sectionIndex === 0);
  const corvette = useAppStore((state) => state.carIndex === DEFAULT_CAR_INDEX);
  const studio = useAppStore((state) => !lowLight(state.themeName));
  const retry = useAppStore((state) => state.retryScene);

  const showCorvette = corvette && galleryAngle === null;
  const angle = galleryAngle ?? 0;
  return (
    <div className="showroom-fallback" aria-hidden={!intro}>
      {showCorvette ? <CorvettePhoto studio={studio} /> : <F40Photo angle={angle} />}
      {intro && (
        <div className="scene-recovery">
          <div className="scene-recovery-title">
            {showCorvette ? 'Corvette C8.R' : 'Ferrari F40'}
            {corvette && (
              <button type="button" onClick={() => setGalleryAngle(showCorvette ? 0 : null)}>
                {showCorvette ? 'F40 photos' : 'Back to Corvette'}
              </button>
            )}
          </div>
          {!showCorvette && (
            <div className="scene-recovery-angles" role="group" aria-label="F40 photographs">
              {angles.map(({ label }, index) => (
                <button
                  type="button"
                  key={label}
                  aria-pressed={index === angle}
                  onClick={() => setGalleryAngle(index)}
                >
                  {label}
                </button>
              ))}
            </div>
          )}
          <div className="scene-recovery-actions">
            <span role="status">3D unavailable</span>
            <button type="button" onClick={retry}>
              <ControlIcon name="reset" /> Retry 3D
            </button>
            <a href="#sec-work">
              View projects <ControlIcon name="arrow" />
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
