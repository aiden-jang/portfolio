import { kamchatkaExample as example } from '../../data/kamchatkaExample';
import './quakeJourney.css';

export function QuakeReadings() {
  return (
    <aside className="quake-journey-readings" aria-label="Recorded Kamchatka depth readings">
      <dl>
        {example.sources.map(({ name, depthKm }) => (
          <div key={name} data-source={name}>
            <dt>{name}</dt>
            <dd>
              {depthKm.toFixed(1)} <small>km</small>
            </dd>
          </div>
        ))}
      </dl>
    </aside>
  );
}

type Agency = (typeof example.sources)[number]['name'];
const maxDepth = 80;

export function DepthComparison({
  agency,
  select,
}: {
  agency: Agency;
  select: (name: Agency) => void;
}) {
  return (
    <div className="quake-scale" role="group" aria-label="Choose depth reading">
      {[0, 20, 40, 60, maxDepth].map((depth) => (
        <span key={depth} aria-hidden="true">
          {depth}
          {depth === 0 && ' km'}
        </span>
      ))}
      {example.sources.map(({ name, depthKm }) => (
        <button
          type="button"
          key={name}
          data-source={name}
          aria-pressed={agency === name}
          style={{ top: (depthKm / maxDepth) * 100 + '%' }}
          onClick={() => select(name)}
        >
          <span>
            {name} <b>{depthKm.toFixed(1)}</b> km
          </span>
        </button>
      ))}
    </div>
  );
}
