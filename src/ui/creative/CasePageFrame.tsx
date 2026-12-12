import type { MouseEventHandler, ReactNode } from 'react';
import { ControlIcon } from '../ControlIcon';
import { ResumeButton } from '../ResumeButton';
import { stories } from './caseStories';
import type { StoryId } from './storyRoutes';

type Props = {
  id: StoryId;
  fromIndex: boolean;
  backHref: string;
  previous?: { href: string; onClick: MouseEventHandler<HTMLAnchorElement> };
  onBack?: MouseEventHandler<HTMLAnchorElement>;
  children: ReactNode;
};

export function CasePageFrame({ id, fromIndex, backHref, onBack, previous, children }: Props) {
  const story = stories[id];
  return (
    <div className="creative-case" data-case={id} data-opening="evidence">
      <header className="creative-case-nav">
        <a href={previous?.href ?? backHref} onClick={previous?.onClick ?? onBack}>
          <ControlIcon name="arrow" />{' '}
          {previous ? 'Meanwhile' : fromIndex ? 'Work index' : 'Portfolio'}
        </a>
        <span className="case-opening-label">{story.label}</span>
        <ResumeButton inline />
      </header>
      <main className="story-scroll-area creative-case-content">
        <header
          className={
            id === 'iodine' ? 'creative-case-heading iodine-case-heading' : 'creative-case-heading'
          }
        >
          {id === 'ad-slot-details-120-1-api-call' ? (
            <div className="batch-title">
              <small>
                <span data-nosnippet>Zeta Global</span> <span aria-hidden="true">/</span> API
                performance
              </small>
              <h1 tabIndex={-1} aria-label={story.title}>
                From a minute to <em>two seconds.</em>
              </h1>
            </div>
          ) : (
            <h1 tabIndex={-1}>{story.title}</h1>
          )}
          {id !== 'iodine' && <p>{story.role}</p>}
        </header>
        {children}
      </main>
    </div>
  );
}
