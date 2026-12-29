import { useId, useState, type KeyboardEvent } from 'react';
import { NativeAdMap } from './NativeAdMap';
import './native-ad-targeting.css';

const locations = [
  { state: 'nj', label: 'New Jersey' },
  { state: 'ny', label: 'New York' },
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

  return (
    <section className="geo-demo" aria-label="Example of native ad targeting" data-reader={reader}>
      <div className="geo-mapview" role="group" aria-label="Reader location">
        <NativeAdMap newYork={eligible} />
        {locations.map(({ state, label }, index) => (
          <button
            key={state}
            type="button"
            className="geo-marker"
            data-state={state}
            aria-label={'Place reader in ' + label}
            aria-pressed={reader === state}
            aria-controls={paper}
            onClick={() => setReader(state)}
            onKeyDown={(event) => chooseLocation(event, index)}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="geo-rule">
        <span>New York only</span>
        <span className="geo-result" role="status">
          {eligible ? 'Ad eligible' : 'Ad excluded'}
        </span>
      </div>
      <section className="geo-edition" aria-label="Illustrative newsletter" id={paper}>
        <strong key={reader}>{eligible ? 'See the city by water' : 'Along the Hudson'}</strong>
        <span>{eligible ? 'Sponsored by River Line' : 'From the city desk'}</span>
      </section>
    </section>
  );
}
