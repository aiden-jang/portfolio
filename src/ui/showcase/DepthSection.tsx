import { kamchatkaExample } from '../../data/kamchatkaExample';
import type { CSSProperties } from 'react';

type Agency = (typeof kamchatkaExample.sources)[number]['name'];
const [usgs, emsc] = kamchatkaExample.sources;
const range = 80;
const gap = (emsc.depthKm - usgs.depthKm).toFixed(1);

export function DepthSection({
  selected,
  onSelect,
}: {
  selected: Agency;
  onSelect?: (agency: Agency) => void;
}) {
  return (
    <figure className="earth-depth creative-depth">
      <figcaption>
        <strong>Depth below the surface</strong>
        <span>M5.8 from both agencies</span>
      </figcaption>
      <div
        className="creative-depth-scale"
        style={
          {
            '--usgs-depth': (usgs.depthKm / range) * 100 + '%',
            '--gap-depth': ((emsc.depthKm - usgs.depthKm) / range) * 100 + '%',
          } as CSSProperties
        }
      >
        <div className="creative-depth-ticks" aria-hidden="true">
          {[0, 20, 40, 60, 80].map((label) => (
            <span key={label}>
              {label}
              {label === 0 && ' km'}
            </span>
          ))}
        </div>
        <div
          className="creative-depth-levels"
          role="group"
          aria-label={onSelect ? 'Highlight a reported depth' : 'Reported depths'}
        >
          {kamchatkaExample.sources.map(({ name, depthKm }) => (
            <button
              type="button"
              key={name}
              data-agency={name}
              aria-pressed={name === selected}
              disabled={!onSelect}
              onClick={() => onSelect?.(name)}
              style={{ top: (depthKm / range) * 100 + '%' }}
            >
              <span>
                <strong>{name}</strong> {depthKm.toFixed(1)} km
              </span>
            </button>
          ))}
          <div className="creative-depth-gap">
            <span>
              <span className="sr-only">Depth difference of </span>
              {gap} km
            </span>
          </div>
        </div>
      </div>
    </figure>
  );
}
