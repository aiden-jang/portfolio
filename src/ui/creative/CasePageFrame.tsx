import { kamchatkaExample } from '../../data/kamchatkaExample';
import type { MouseEventHandler, ReactNode } from 'react';
import { ControlIcon } from '../ControlIcon';
import { ResumeButton } from '../ResumeButton';
import { stories } from './caseStories';
import type { FeaturedStory } from './storyRoutes';

type Props = {
  id: Exclude<FeaturedStory, 'ad-slot-details-120-1-api-call'>;
  fromIndex: boolean;
  backHref: string;

  onBack?: MouseEventHandler<HTMLAnchorElement>;
  children: ReactNode;
};

export function CasePageFrame({ id, fromIndex, backHref, onBack, children }: Props) {
  const story = stories[id];
  return (
    <div className="creative-case" data-case={id} data-opening="evidence">
      <header className="creative-case-nav">
        <a href={backHref} onClick={onBack}>
          <ControlIcon name="arrow" /> {fromIndex ? 'Work index' : 'Portfolio'}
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
          {id === 'everythingisfine' && (
            <small>
              Kamchatka <i /> {kamchatkaExample.date}
            </small>
          )}
          <h1 tabIndex={-1}>
            {id === 'everythingisfine' ? (
              <>
                One quake. <em>Two depths.</em>
              </>
            ) : (
              story.title
            )}
          </h1>
          {id !== 'iodine' && <p>{story.role}</p>}
        </header>
        {children}
      </main>
    </div>
  );
}
