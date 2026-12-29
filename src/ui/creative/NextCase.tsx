import type { MouseEventHandler } from 'react';
import { caseScenes } from '../../data/caseScenes';
import { ControlIcon } from '../ControlIcon';
import { stories } from './caseStories';
import { EngineeringArt } from './EngineeringArt';
import { drawRequestPoster } from './requestTransition';
import type { FeaturedStory } from './storyRoutes';

export function NextCase({
  id,
  href,
  onClick,
  continuation,
}: {
  id: FeaturedStory;
  continuation?: boolean;
  href: string;
  onClick?: MouseEventHandler<HTMLAnchorElement>;
}) {
  if (continuation) {
    const [slug, name] =
      id === 'meanwhile'
        ? ['iodine', 'Iodine']
        : id === 'iodine'
          ? ['request-batching', 'Ad Slot Details']
          : ['meanwhile', 'meanwhile.'];
    return (
      <aside className="project-continuation">
        <a href={'/work/' + slug + '/'}>
          <span>Next project</span>
          <strong>
            {name} <ControlIcon name="arrow" />
          </strong>
        </a>
      </aside>
    );
  }
  const story = stories[id];
  const batching = id === 'meanwhile';
  const preview = batching ? 'request-preview' : 'engineering-handoff';
  return (
    <aside className={'creative-case-next ' + preview} data-next={story.next}>
      <a href={href} onClick={onClick}>
        <span className="request-preview-copy">
          <small>Next case study</small>
          <strong>{caseScenes[story.next].title}</strong>
          <span>{story.nextDetail}</span>
          <span className="request-preview-action">
            Read the case study <ControlIcon name="arrow" />
          </span>
        </span>
        {batching ? (
          <span className="request-preview-art" aria-hidden="true">
            <canvas ref={drawRequestPoster} width="1920" height="828" />
            <span>120</span>
          </span>
        ) : (
          <span className="engineering-illustration">
            <EngineeringArt migrations={id === 'iodine'} />
          </span>
        )}
      </a>
    </aside>
  );
}
