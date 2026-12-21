import { supportLegacyProjectLinks } from '../src/ui/legacyProjectLink';
import { readOpeningTheme } from '../src/lighting';
import { AgentProfile } from './AgentProfile';
import { useLayoutEffect, useState } from 'react';
import { ProjectCovers } from './covers/ProjectCovers';
import { WorkPreview } from './WorkPreview';
import { createRoot } from 'react-dom/client';
import { contactEmail } from '../src/data/contact';
import { projectDestinations, type ProjectDestination } from '../src/data/projectDestinations';
import { Monogram } from '../src/ui/Brand';
import { NavigationLinks } from '../src/ui/NavigationLinks';
import { ResumeButton } from '../src/ui/ResumeButton';
import { ControlIcon } from '../src/ui/ControlIcon';
import { AboutReel } from '../src/ui/sections/AboutReel';
import { ExperienceRoles } from '../src/ui/sections/Experience';
import { EngineeringStories } from '../src/ui/sections/EngineeringStories';
import { followWorkRow, useWorkIndexReturn } from '../src/ui/workIndexNavigation';
import './base.css';
import './index.css';
import './exhibition.css';
import '../src/ui/blue-hour.css';
import '../src/ui/work-transition.css';
import '../src/ui/atmosphere.css';
import './agent-profile.css';

function FeaturedEntry({ project }: { project: ProjectDestination }) {
  const { id, title, description, reader, demo, action, external, externalLabel } = project;
  if (id !== 'meanwhile' && id !== 'iodine') return null;
  return (
    <article className={'index-project index-project-' + id} data-featured>
      <WorkPreview id={id} />
      <div className="index-project-copy">
        <a
          className="index-project-name"
          href={reader}
          data-work-row={id}
          onClick={followWorkRow}
          aria-label={title + ' — Case study'}
        >
          <h3>{title}</h3>
          <p>{description}</p>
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

function WorkIndex() {
  const [agent, setAgent] = useState(location.hash === '#agent');
  useWorkIndexReturn();
  useLayoutEffect(() => {
    const onHash = () => setAgent(location.hash === '#agent');
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);
  useLayoutEffect(() => {
    const target = location.hash.slice(1);
    if (agent || target === 'human') {
      window.scrollTo({ top: 0, behavior: 'instant' });
      return;
    }
    if (!['projects-heading', 'experience', 'about'].includes(target)) return;
    const navigation = performance.getEntriesByType('navigation')[0] as
      PerformanceNavigationTiming | undefined;
    if (navigation?.type === 'back_forward') return;
    document.getElementById(target)?.scrollIntoView({ behavior: 'instant' });
  }, [agent]);
  return (
    <div className="index-page">
      <header className="index-nav">
        <a href="/" aria-label="AJ / portfolio — Aiden Jang’s home">
          <Monogram />
        </a>
        <span className="brand-location">New York, NY</span>
        <nav aria-label="Portfolio">
          <div className="portfolio-format" role="group" aria-label="Portfolio format">
            <a href="#human" aria-current={!agent ? 'page' : undefined}>
              Human
            </a>
            <a href="#agent" aria-current={agent ? 'page' : undefined}>
              Agent
            </a>
          </div>
          <NavigationLinks>
            <a href="#experience">Experience</a>
            <a href="#projects-heading">Projects</a>
            <a href="/?garage=studio">Garage</a>
            <a href="/#sec-contact">Contact</a>
          </NavigationLinks>
          <ResumeButton inline />
        </nav>
      </header>
      {agent ? (
        <AgentProfile />
      ) : (
        <main>
          <header className="index-masthead">
            <h1>
              Work <span className="title-script">index</span>
            </h1>
          </header>
          <section id="experience" aria-labelledby="experience-history-title">
            <EngineeringStories
              indexRoles={
                <>
                  <h2 id="experience-history-title">Experience</h2>
                  <ExperienceRoles />
                  <ResumeButton inline />
                </>
              }
            />
          </section>
          <section className="index-projects" aria-labelledby="projects-heading">
            <header className="index-projects-heading">
              <h2 id="projects-heading" tabIndex={-1}>
                Projects
              </h2>
              <p>Personal work and open source</p>
            </header>
            <div className="index-catalog">
              {projectDestinations.map((project) => (
                <FeaturedEntry key={project.id} project={project} />
              ))}
            </div>
            <ProjectCovers />
          </section>
          <section className="index-about" id="about">
            <div>
              <h2>Aiden Jang</h2>
              <p>Software engineer in New York.</p>
              <p className="index-bio">
                I made three apps for dinner with friends. One picks a spot, one splits the bill,
                and one remembers what to order again.
              </p>
            </div>
            <AboutReel />
          </section>
        </main>
      )}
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
  supportLegacyProjectLinks();
  document.body.dataset.theme = readOpeningTheme();

  createRoot(document.getElementById('work-root')!).render(
    <>
      <span className="sr-only" id="external-link-hint">
        Opens in a new tab
      </span>
      <WorkIndex />
    </>,
  );
}
