import type { MouseEventHandler } from 'react';
import { ControlIcon } from '../ControlIcon';
import { stories } from './caseStories';
import { EngineeringArt } from './EngineeringArt';
import { drawRequestPoster } from './requestTransition';
import type { FeaturedStory } from './storyRoutes';

export function NextCase({
  id,
  href,
  onClick,
}: {
  id: FeaturedStory;
  href: string;
  onClick?: MouseEventHandler<HTMLAnchorElement>;
}) {
  const story = stories[id];
  const batching = id === 'everythingisfine';
  const preview = batching ? 'request-preview' : 'engineering-handoff';
  return (
    <aside className={'creative-case-next ' + preview} data-next={story.next}>
      <a href={href} onClick={onClick}>
        <span className="request-preview-copy">
          <small>Next case study</small>
          <strong>{story.nextLabel}</strong>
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
