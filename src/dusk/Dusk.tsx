import { useLayoutEffect } from 'react';
import { Analytics } from '@vercel/analytics/react';
import { SpeedInsights } from '@vercel/speed-insights/react';
import { publicAnalyticsUrl } from '../analytics';
import { contactEmail, resumeHref, SOCIAL_LINKS } from '../data/contact';
import { PREVIEWS } from '../data/projectPreviews';
import credits from '../data/carCredits.json';
import { useFilm } from './useFilm';
import './dusk.css';
import './work.css';

const model = credits['ferrari-f120-f40.glb'];
const external = {
  target: '_blank',
  rel: 'noopener noreferrer',
  'aria-describedby': 'external-link-hint',
};
const projects = [
  ['meanwhile', 'Meanwhile'],
  ['iodine', 'Iodine'],
] as const;

function Still({ scene }: { scene: 'roof' | 'water' }) {
  return (
    <picture>
      <source media="(max-aspect-ratio: 4/5)" srcSet={`/dusk/${scene}-phone.webp`} />
      <img
        className="dusk-still"
        alt=""
        src={`/dusk/${scene}-desktop.webp`}
        loading={scene === 'roof' ? 'eager' : 'lazy'}
        fetchPriority={scene === 'roof' ? 'high' : 'low'}
      />
    </picture>
  );
}

function Contact({ title = false }: { title?: boolean }) {
  return (
    <div className="dusk-contact">
      {title && <h2 className="sr-only">Contact</h2>}
      <a href={'mailto:' + contactEmail}>{contactEmail}</a>
      <div>
        {SOCIAL_LINKS.map(({ label, url }) => (
          <a key={label} href={url} {...external}>
            {label} <span aria-hidden="true">↗</span>
          </a>
        ))}
      </div>
    </div>
  );
}

function Opening() {
  const { canvas, status, toggle } = useFilm();
  return (
    <section id="home" className="dusk-scene" data-shot="0" aria-label="Introduction">
      <Still scene="roof" />
      <canvas ref={canvas} hidden aria-hidden="true" />
      <div className="dusk-wash" />
      <header>
        <a className="dusk-mark" href="#home" aria-label="Aiden Jang home">
          AJ
        </a>
        <nav aria-label="Portfolio navigation">
          <a href="#selected-work">Work</a>
          <a href="#contact">Contact</a>
          <a href={resumeHref} {...external}>
            Résumé <span aria-hidden="true">↗</span>
          </a>
        </nav>
      </header>
      <div className="dusk-name">
        <h1>Aiden Jang</h1>
        <p>
          Full-stack engineer in New York.
          <br />
          <span>Currently at Zeta Global.</span>
        </p>
      </div>
      <div className="dusk-lamp" aria-hidden="true">
        <div>Garage</div>
        <p>Ferrari F40</p>
      </div>
      <Contact />
      <div className="dusk-base">
        <a href="#selected-work">
          Selected work <span aria-hidden="true">↓</span>
        </a>
        {status !== 'Unavailable' && (
          <button
            type="button"
            onClick={toggle}
            aria-label={status + ' F40 film'}
            title={status + ' F40 film'}
          >
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="currentColor">
              {status === 'Pause' ? (
                <path d="M6 4h4v16H6zm8 0h4v16h-4z" />
              ) : status === 'Replay' ? (
                <path
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  d="M4 10a8 8 0 1 1 1 7M4 4v6h6"
                />
              ) : (
                <path d="M6 3l14 9-14 9z" />
              )}
            </svg>
          </button>
        )}
        <a href="/?car=0" className="dusk-garage">
          Garage <span aria-hidden="true">↗</span>
        </a>
      </div>
    </section>
  );
}

function Work() {
  return (
    <section className="dusk-work" id="selected-work">
      <div className="dusk-work-head">
        <h2>Selected work</h2>
        <a href="/#projects">
          All projects <span aria-hidden="true">↗</span>
        </a>
      </div>
      <div className="dusk-grid">
        {projects.map(([id, name]) => (
          <a key={id} href={`/cases/${id}/`}>
            <div>
              <img src={`/projects/${id}-work-cover.webp`} alt="" loading="lazy" />
            </div>
            <h3>
              {name}
              <span aria-hidden="true">↗</span>
            </h3>
            <p>{PREVIEWS[id].description}</p>
          </a>
        ))}
      </div>
      <div className="dusk-more">
        <a href="/?car=0#sec-experience">
          Experience <span aria-hidden="true">↗</span>
        </a>
        <a href="/work/#agent">
          Ask about a project <span aria-hidden="true">↗</span>
        </a>
      </div>
    </section>
  );
}

export function Dusk() {
  useLayoutEffect(() => {
    document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' });
  }, []);
  return (
    <>
      <main className="dusk">
        <Opening />
        <Work />
        <section id="contact" className="dusk-scene" data-shot="5">
          <Still scene="water" />
          <div className="dusk-wash" />
          <Contact title />
          <footer className="dusk-base">
            <small>
              <a href={model.url} {...external}>
                F40 by {model.author}
              </a>{' '}
              ·{' '}
              <a href={model.licenseUrl} {...external}>
                {model.license}
              </a>
              <br />
              Adapted materials, lighting and lenses
            </small>
            <a href="#home">
              Back to top <span aria-hidden="true">↑</span>
            </a>
          </footer>
        </section>
      </main>
      <Analytics beforeSend={publicAnalyticsUrl} />
      <SpeedInsights beforeSend={publicAnalyticsUrl} route="/" />
    </>
  );
}
