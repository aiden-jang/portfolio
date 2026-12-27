import type { Collection } from '../ui/collectionLinks';
import { requestTraces } from './projects/strand';
import { resumeHref, contactEmail, SOCIAL_LINKS } from '../data/contact';
import { projectDestinations, type ProjectDestination } from '../data/projectDestinations';
import { followWorkRow, useWorkIndexReturn } from '../ui/workIndexNavigation';
import { ControlIcon } from '../ui/ControlIcon';
import { EngineeringStories } from '../ui/sections/EngineeringStories';
import { AboutReel } from '../ui/sections/AboutReel';
import { ProjectCovers } from '../../work/covers/ProjectCovers';
import { WorkPreview } from '../../work/WorkPreview';
import '../../work/exhibition.css';

function RequestPreview() {
  return (
    <svg width="100%" height="100%" viewBox="0 0 1500 960" preserveAspectRatio="none">
      <defs>
        <linearGradient id="gallery-light">
          <stop stopColor="#879bff" />
          <stop offset=".59" stopColor="#ff5b34" />
          <stop offset="1" stopColor="#ffdaa1" />
        </linearGradient>
        <radialGradient id="gallery-glow">
          <stop stopColor="#fffae1" />
          <stop offset=".08" stopColor="#ffb947" />
          <stop offset=".25" stopColor="#ff430f" stopOpacity=".7" />
          <stop offset="1" stopColor="#ff350c" stopOpacity="0" />
        </radialGradient>
      </defs>
      <path
        d={requestTraces()}
        fill="none"
        stroke="url(#gallery-light)"
        strokeWidth="2.4"
        opacity=".63"
      />
      <path d="M1155 480h345" stroke="#ff774e" strokeWidth="4" opacity=".75" />
      <circle cx="1155" cy="480" r="150" fill="url(#gallery-glow)" />
      <circle cx="1155" cy="480" r="12" fill="#fffada" />
    </svg>
  );
}

function FeaturedEntry({ project }: { project: ProjectDestination }) {
  const { id, title, demo, action, external, externalLabel } = project;
  if (id !== 'meanwhile' && id !== 'iodine') return null;
  return (
    <article className={'index-project index-project-' + id} data-featured>
      <WorkPreview id={id} />
      <div className="index-project-copy">
        <a
          className="index-project-name"
          href={'/work/' + id + '/'}
          data-work-row={id}
          onClick={followWorkRow}
          aria-label={title + ' — Case study'}
        >
          <h3>{title}</h3>

          <span className="index-case-cue" aria-hidden="true">
            Case study <ControlIcon name="arrow" />
          </span>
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

export function Gallery({ section }: { section: Collection }) {
  useWorkIndexReturn();
  return (
    <div className={'collection-view collection-' + section}>
      <span className="sr-only" id="external-link-hint">
        Opens in a new tab
      </span>
      {section === 'projects' ? (
        <section aria-labelledby="galleryTitle">
          <h2 id="galleryTitle">
            Projects
            <sup aria-hidden="true">{String(projectDestinations.length).padStart(2, '0')}</sup>
          </h2>
          <div className="index-catalog">
            {projectDestinations
              .filter((project) => project.featured)
              .map((project) => (
                <FeaturedEntry key={project.id} project={project} />
              ))}
          </div>
          <ProjectCovers />
        </section>
      ) : section === 'engineering' ? (
        <section aria-labelledby="engineeringTitle">
          <h2 id="engineeringTitle">Engineering</h2>
          <EngineeringStories requestArt={<RequestPreview />} />
        </section>
      ) : (
        <section className="index-about">
          <div>
            <h2>Aiden Jang</h2>
            <p>Full-stack engineer in New York.</p>
            <div className="about-links">
              {SOCIAL_LINKS.map(({ label, url }) => (
                <a key={label} href={url} target="_blank" rel="noopener noreferrer">
                  {label} ↗
                </a>
              ))}
            </div>
          </div>
          <AboutReel />
        </section>
      )}
      <footer role="contentinfo">
        <a href="/">Portfolio</a>
        <a href="/work/#agent">Agent</a>
        <a href={resumeHref} target="_blank" rel="noopener">
          Résumé ↗
        </a>
        <a href={'mailto:' + contactEmail}>{contactEmail}</a>
      </footer>
    </div>
  );
}
