import '../arrow.css';
import { kamchatkaExample as example } from '../../data/kamchatkaExample';
import { useState } from 'react';
import { SCREENSHOT_SIZES } from '../../data/screenshotSizes';

const globe = '/projects/kamchatka-globe.jpg';

export function EarthquakeGlobeStill() {
  const [failed, setFailed] = useState(false);
  const [width, height] = SCREENSHOT_SIZES[globe];
  if (failed)
    return (
      <span className="screenshot-unavailable" role="status">
        Globe image unavailable.
      </span>
    );
  return (
    <img
      src={globe}
      alt="Globe centered on the North Pacific, with the Kamchatka earthquake marked"
      width={width}
      height={height}
      onError={() => setFailed(true)}
    />
  );
}

function EarthquakeReadings({ merge = false }: { merge?: boolean }) {
  return (
    <div className={merge ? 'earthquake-merge' : undefined}>
      <dl className="earthquake-readings">
        {example.sources.map(({ name, magnitude, depthKm, scale }) => (
          <div key={name}>
            <dt>{name}</dt>
            <dd>
              <strong>
                M{magnitude.toFixed(1)} <small>{scale}</small>
              </strong>
              <span>{depthKm.toFixed(1)} km deep</span>
            </dd>
          </div>
        ))}
      </dl>
      {merge && (
        <>
          <EarthquakeMatchSignals />
          <span className="reading-connector" aria-hidden="true" />
          <div className="earthquake-merged">
            <strong>One event on the globe</strong>
            <span>Both source readings stay attached.</span>
          </div>
        </>
      )}
    </div>
  );
}

export function EarthquakeMatchSignals() {
  return (
    <dl className="earthquake-match-signals" aria-label="Why the reports match">
      <div>
        <dt>Time apart</dt>
        <dd>{example.difference.seconds} s</dd>
      </div>
      <div>
        <dt>Distance apart</dt>
        <dd>{example.difference.kilometres} km</dd>
      </div>
      <div>
        <dt>Both magnitudes</dt>
        <dd>M{example.sources[0].magnitude.toFixed(1)}</dd>
      </div>
    </dl>
  );
}

export function EarthquakeMatch() {
  return (
    <figure className="featured-story-evidence">
      <div className="featured-story-evidence-heading">
        <strong>Kamchatka, {example.date}</strong>
        <span>Recorded example</span>
      </div>
      <EarthquakeReadings merge />
      <figcaption>
        Time, location and magnitude help identify likely duplicates.{' '}
        <a
          href={example.report}
          target="_blank"
          rel="noopener"
          aria-describedby="external-link-hint"
        >
          USGS report <i aria-hidden="true" data-arrow="out" />
        </a>
      </figcaption>
    </figure>
  );
}
