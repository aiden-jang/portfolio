import type { Collection } from '../ui/collectionLinks';
import { EngineeringDiagram } from './EngineeringDiagram';
import { projectDestinations, type ProjectDestination } from '../data/projectDestinations';
import { followWorkRow, useWorkIndexReturn } from '../ui/workIndexNavigation';
import { ControlIcon } from '../ui/ControlIcon';
import { EngineeringStories } from '../ui/sections/EngineeringStories';
import { ProjectCovers } from '../../work/covers/ProjectCovers';
import { WorkPreview } from '../../work/WorkPreview';
import '../../work/exhibition.css';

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
      ) : (
        <section aria-labelledby="engineeringTitle">
          <h2 id="engineeringTitle">Engineering</h2>
          <EngineeringStories diagram={EngineeringDiagram} />
        </section>
      )}
    </div>
  );
}
