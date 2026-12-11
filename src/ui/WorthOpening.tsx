import { useState } from 'react';
import { StoryScreenshot } from './StoryScreenshot';
import './worth-opening.css';

export function WorthOpening() {
  const [revisited, setRevisited] = useState(false);

  return (
    <section className="worth-opening" aria-label="Verdict and sample revisit">
      <StoryScreenshot
        image="/projects/worth-verdict.webp"
        alt="Goose Island IPA marked Favorite in worth"
        name="worth"
        caption="Favorite verdict"
      />
      <figure className="worth-revisit">
        <figcaption>Sample revisit</figcaption>
        <div role="status">
          <strong className="worth-sample-title">
            Oat flat white{' '}
            <span className="worth-sample-rank">
              <span className="sr-only">rank </span>#{revisited ? 2 : 4}
            </span>
          </strong>
          <p>First note · Creamy, with a short finish.</p>
          {revisited && <p>Second visit · More balanced this time.</p>}
        </div>
        <button type="button" onClick={() => setRevisited((current) => !current)}>
          {revisited ? 'Reset example' : 'Revisit and move up'}
        </button>
      </figure>
    </section>
  );
}
