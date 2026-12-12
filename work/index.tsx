import { useLayoutEffect } from 'react';
import { WorkPreview } from './WorkPreview';
import { createRoot } from 'react-dom/client';
import { workId } from '../src/data/workItems';
import { contactEmail } from '../src/data/contact';
import { projectDestinations, type ProjectDestination } from '../src/data/projectDestinations';
import { ResumeButton } from '../src/ui/ResumeButton';
import { ControlIcon } from '../src/ui/ControlIcon';
import { AboutReel } from '../src/ui/sections/AboutReel';
import type { WorkDetail } from '../src/types';
import {
  ExperienceRoles,
  ExperienceOutcomes,
  MoreEngineeringWork,
} from '../src/ui/sections/Experience';
import { followWorkRow, openWorkRow, useWorkIndexReturn } from '../src/ui/workIndexNavigation';
import './base.css';
import './index.css';
import './exhibition.css';

function ProjectEntry({ project }: { project: ProjectDestination }) {
  const { id, title, description, image, featured, reader, demo, action, external, externalLabel } =
    project;
  const label = featured ? 'Case study' : 'Project notes';
  return (
    <article className={'index-project index-project-' + id} data-featured={featured || undefined}>
      {id === 'everythingisfine' || id === 'iodine' ? (
        <WorkPreview id={id} />
      ) : (
        <a
          className="index-project-cover"
          href={reader}
          onClick={followWorkRow}
          data-work-row={'cover-' + id}
          tabIndex={-1}
          aria-label={label + ' for ' + title}
        >
          <picture>
            {id === 'iguess' && (
              <source media="(max-width: 640px)" srcSet="/projects/iguess-turnstile.webp" />
            )}
            {id === 'wherever' && (
              <source
                type="image/webp"
                srcSet="/projects/wherever-cover-192.webp 192w, /projects/wherever-cover-384.webp 384w"
                sizes="(max-width: 760px) clamp(62px, 20vw, 96px), clamp(110px, 10.3vw, 165px)"
              />
            )}
            <img src={'/projects/' + image} alt="" loading="lazy" width={180} height={126} />
          </picture>
        </a>
      )}
      <div className="index-project-copy">
        <a
          className="index-project-name"
          href={reader}
          data-work-row={id}
          onClick={followWorkRow}
          aria-label={title + ' — ' + label}
        >
          <h3>
            {title}
            <span className="index-case-cue" aria-hidden="true">
              {featured ? 'Case study' : 'Notes'} <ControlIcon name="arrow" />
            </span>
          </h3>
          <p>{description}</p>
        </a>
        <div className="index-project-actions">
          {demo && action && (
            <a
              href={demo}
              data-work-row={'demo-' + id}
              onClick={followWorkRow}
              aria-label={action + ' — ' + title}
            >
              {action} <ControlIcon name="arrow" />
            </a>
          )}
          <a
            href={external}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={externalLabel + ' — ' + title}
            aria-describedby="external-link-hint"
          >
            {externalLabel} <ControlIcon name="arrow" />
          </a>
        </div>
      </div>
    </article>
  );
}

function readExperience(item: WorkDetail, row: HTMLElement) {
  openWorkRow(row, '/#work/' + workId(item));
}

export function WorkIndex() {
  useWorkIndexReturn();
  useLayoutEffect(() => {
    const target = location.hash.slice(1);
    if (!['projects-heading', 'experience', 'about'].includes(target)) return;
    const navigation = performance.getEntriesByType('navigation')[0] as
      PerformanceNavigationTiming | undefined;
    if (navigation?.type === 'back_forward') return;
    document.getElementById(target)?.scrollIntoView({ behavior: 'instant' });
  }, []);
  return (
    <div className="index-page">
      <header className="index-nav">
        <a href="/" aria-label="AJ / portfolio — Aiden Jang’s home">
          AJ<span className="index-home-label">&nbsp;/ portfolio</span>
        </a>
        <nav aria-label="Portfolio">
          <a href="#experience">Experience</a>
          <a href="#projects-heading">Projects</a>
          <a href="/?garage=studio">Garage</a>
          <a href="/#sec-contact">Contact</a>
        </nav>
      </header>
      <main>
        <header className="index-masthead">
          <h1>Work index</h1>
        </header>
        <section
          className="index-history"
          id="experience"
          aria-labelledby="experience-history-title"
        >
          <div className="index-roles">
            <h2 id="experience-history-title">Experience</h2>
            <ExperienceRoles />
            <ResumeButton inline />
          </div>
          <div className="index-cases">
            <a
              className="experience-outcome"
              href="/cases/request-batching/"
              data-work-row="request-batching"
              onClick={followWorkRow}
            >
              <span className="experience-figure">
                <strong>120 → 1</strong>
                <span>API requests</span>
              </span>
              <span className="experience-story">
                <strong>Ad Slot Details</strong>
                <span>Batching requests cut load time from about 60 seconds to 2.</span>
              </span>
              <ControlIcon name="arrow" className="experience-arrow" />
            </a>
            <ExperienceOutcomes onOpen={readExperience} />
            <MoreEngineeringWork onOpen={readExperience} />
          </div>
        </section>
        <section className="index-projects" aria-labelledby="projects-heading">
          <h2 id="projects-heading" tabIndex={-1}>
            Projects
          </h2>
          <div className="index-catalog">
            {projectDestinations.map((project) => (
              <ProjectEntry key={project.id} project={project} />
            ))}
          </div>
        </section>
        <section className="index-about" id="about">
          <div>
            <h2>Aiden Jang</h2>
            <p>Software engineer in New York.</p>
            <p className="index-bio">
              I made three apps for dinner with friends. One picks a spot, one splits the bill, and
              one remembers what to order again.
            </p>
          </div>
          <AboutReel />
        </section>
      </main>
      <footer>
        <a href="/">
          <ControlIcon name="arrow" /> Portfolio
        </a>
        <a href={'mailto:' + contactEmail}>{contactEmail}</a>
      </footer>
    </div>
  );
}
const isDinner =
  /^\/work\/dinner(?:\/index\.html|\/)?$/.test(location.pathname) ||
  new URLSearchParams(location.search).get('story') === 'dinner';
if (isDinner) {
  // Static hosts may serve the index for older ?story=dinner links.
  void import('./dinner/index');
} else {
  createRoot(document.getElementById('work-root')!).render(
    <>
      <span className="sr-only" id="external-link-hint">
        Opens in a new tab
      </span>
      <WorkIndex />
    </>,
  );
}
