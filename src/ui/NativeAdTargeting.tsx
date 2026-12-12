import { useId, useState, type KeyboardEvent } from 'react';
import { NativeAdMap } from './NativeAdMap';
import './native-ad-targeting.css';

const locations = [
  { state: 'ny', label: 'New York' },
  { state: 'nj', label: 'New Jersey' },
] as const;
type Reader = (typeof locations)[number]['state'];

function chooseLocation(event: KeyboardEvent<HTMLButtonElement>, index: number) {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  const next = {
    Home: 0,
    End: 1,
    ArrowLeft: 1 - index,
    ArrowRight: 1 - index,
    ArrowUp: 1 - index,
    ArrowDown: 1 - index,
  }[event.key];
  if (next === undefined) return;
  event.preventDefault();
  event.stopPropagation();
  const button = event.currentTarget.parentElement?.querySelectorAll('button')[next];
  button?.focus({ preventScroll: true });
  button?.click();
}

export function NativeAdTargeting() {
  const [reader, setReader] = useState<Reader>('ny');
  const eligible = reader === 'ny';
  const paper = useId();

  function buttons(onMap: boolean) {
    return locations.map(({ state, label }, index) => (
      <button
        key={state}
        type="button"
        className={onMap ? 'geo-marker' : 'geo-state'}
        data-state={state}
        aria-label={onMap ? 'Place reader in ' + label : undefined}
        aria-pressed={reader === state}
        aria-controls={paper}
        tabIndex={onMap ? -1 : undefined}
        onClick={() => setReader(state)}
        onKeyDown={onMap ? undefined : (event) => chooseLocation(event, index)}
      >
        {label}
      </button>
    ));
  }

  return (
    <section className="geo-demo" aria-label="Example of native ad targeting" data-reader={reader}>
      <div className="geo-mapview">
        <NativeAdMap newYork={eligible} />
        <div className="geo-opt">
          <span className="geo-label">Reader location</span>
          <div className="geo-states" role="group" aria-label="Reader location">
            {buttons(false)}
          </div>
        </div>
        {buttons(true)}
        <div className="geo-rule">
          <div>
            <small>Example rule</small>
            <strong>New York only</strong>
          </div>
          <span className="geo-result" role="status">
            <svg
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="1.7"
              aria-hidden="true"
            >
              <circle cx="10" cy="10" r="9" />
              <path d={eligible ? 'm6 10 3 3 5-6' : 'M6 10h8'} />
            </svg>
            <span>{eligible ? 'Ad eligible' : 'Ad excluded'}</span>
          </span>
        </div>
      </div>
      <section className="geo-edition" aria-label="Illustrative newsletter" id={paper}>
        <div className="geo-paper">
          <div className="geo-mast">
            <strong>The Current</strong>
            <span>City Edition</span>
          </div>
          <div className="geo-paint" aria-hidden="true" />
          <div className="geo-story">
            <small>{eligible ? 'Sponsored by River Line' : 'From the city desk'}</small>
            <strong>{eligible ? 'See the city by water' : 'Along the Hudson'}</strong>
            <p>
              {eligible
                ? 'Catch the last light on a sunset cruise around lower Manhattan.'
                : 'A walk along the waterfront as the first ferries leave the pier.'}
            </p>
          </div>
        </div>
      </section>
    </section>
  );
}
