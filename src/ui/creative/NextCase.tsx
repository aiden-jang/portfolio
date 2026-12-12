import type { MouseEventHandler } from 'react';
import { ControlIcon } from '../ControlIcon';
import { stories } from './caseStories';
import { drawRequestPoster } from './requestTransition';
import type { StoryId } from './storyRoutes';

export function NextCase({
  id,
  href,
  onClick,
}: {
  id: StoryId;
  href: string;
  onClick?: MouseEventHandler<HTMLAnchorElement>;
}) {
  const story = stories[id];
  if (id === 'everythingisfine')
    return (
      <aside className="creative-case-next request-preview">
        <a href={href} onClick={onClick}>
          <span className="request-preview-copy">
            <small>Next case study</small>
            <strong>{story.nextLabel}</strong>
            <span>{story.nextDetail}</span>
            <span className="request-preview-action">
              Read the case study <ControlIcon name="arrow" />
            </span>
          </span>
          <span className="request-preview-art" aria-hidden="true">
            <canvas ref={drawRequestPoster} width="1920" height="828" />
            <span>120</span>
          </span>
        </a>
      </aside>
    );
  return (
    <aside className="creative-case-next">
      <a href={href} onClick={onClick}>
        <span className="case-preview">
          <small>Next case study</small>
          <strong>{story.nextLabel}</strong>
          <span>{story.nextDetail}</span>
        </span>
        <span className="case-metric">
          <strong>{story.nextMetric}</strong>
          <small>{story.nextUnit}</small>
        </span>
        <ControlIcon name="arrow" />
      </a>
    </aside>
  );
}
