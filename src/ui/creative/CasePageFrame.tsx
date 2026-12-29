import '../arrow.css';
import { WORK_ITEMS } from '../../data/workItems';
import { kamchatkaExample } from '../../data/kamchatkaExample';
import type { MouseEventHandler, ReactNode } from 'react';
import { ControlIcon } from '../ControlIcon';
import { ResumeButton } from '../ResumeButton';
import { stories } from './caseStories';
import type { FeaturedStory } from './storyRoutes';

type Props = {
  id: Exclude<FeaturedStory, 'ad-slot-details-120-1-api-call'>;
  backLabel: string;
  backHref: string;

  onBack?: MouseEventHandler<HTMLAnchorElement>;
  children: ReactNode;
};

export function CasePageFrame({ id, backLabel, backHref, onBack, children }: Props) {
  const story = stories[id];
  return (
    <div className="creative-case" data-case={id} data-opening="evidence">
      <header className="creative-case-nav">
        <a href={backHref} onClick={onBack}>
          <ControlIcon name="arrow" /> {backLabel}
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
          {id === 'meanwhile' && (
            <small>
              Kamchatka <i /> {kamchatkaExample.date}
            </small>
          )}
          <h1 tabIndex={-1}>
            {id === 'meanwhile' ? (
              <>
                One earthquake. <em>Two depths.</em>
              </>
            ) : (
              <>
                What happens after <em>Undo?</em>
              </>
            )}
          </h1>
          {id === 'iodine' ? (
            <p className="iodine-contribution">
              Iodine saves a snapshot before the AI agent edits a file.{' '}
              <a
                href={WORK_ITEMS.find((item) => item.mark === 'iodine')?.link?.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                View commits <i aria-hidden="true" data-arrow="out" />
              </a>
            </p>
          ) : (
            <p>
              The reported origin times differ by {kamchatkaExample.difference.seconds} seconds. The
              globe pairs the reports and keeps both depth estimates.
            </p>
          )}
        </header>
        {children}
      </main>
    </div>
  );
}
