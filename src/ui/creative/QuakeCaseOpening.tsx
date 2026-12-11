import { kamchatkaExample } from '../../data/kamchatkaExample';
import { DepthSection } from '../showcase/DepthSection';
import { EarthquakeGlobeStill, EarthquakeMatchSignals } from '../showcase/EarthquakeEvidence';
import type { EvidenceFrame } from './evidenceNavigation';

type Agency = (typeof kamchatkaExample.sources)[number]['name'];

export function QuakeCaseOpening({
  agency,
  onSelect,
  frame,
}: {
  agency: Agency;
  onSelect?: (agency: Agency) => void;
  frame?: EvidenceFrame;
}) {
  const report = kamchatkaExample.sources.find((source) => source.name === agency);
  return (
    <>
      <section
        className="case-opening-evidence quake-opening"
        aria-label="Kamchatka depth comparison"
        data-agency={agency}
      >
        <figure className="quake-opening-globe">
          {frame ? (
            <div className="case-carried-globe" data-evidence-frame>
              <img src={frame.image} alt={`Globe view from the portfolio. ${frame.place}`} />
            </div>
          ) : (
            <EarthquakeGlobeStill />
          )}
          <figcaption>
            <strong>Off the east coast of Kamchatka</strong>
            <span>
              {kamchatkaExample.date} · {kamchatkaExample.time}
            </span>
          </figcaption>
        </figure>
        <div className="quake-opening-readings">
          <DepthSection selected={agency} onSelect={onSelect} />
          <p className="quake-opening-record" aria-live="polite">
            {agency} report <code>{report?.reportId}</code>
          </p>
        </div>
      </section>
      <EarthquakeMatchSignals />
      <p className="preview-inline-source">
        <a
          href={kamchatkaExample.report}
          target="_blank"
          rel="noopener"
          aria-describedby="external-link-hint"
        >
          USGS event record
        </a>
        <a
          href="https://github.com/aiden-jang/meanwhile/blob/main/src/sources/fixtures/one-quake-both-feeds.json"
          target="_blank"
          rel="noopener"
          aria-describedby="external-link-hint"
        >
          Matching fixture
        </a>
      </p>
    </>
  );
}
