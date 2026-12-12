import {
  followRelatedStory,
  followWorkIndex,
  indexHref,
  plainClick,
  workOrigin,
} from '../workIndexNavigation';
import { useEffect, useState } from 'react';
import { WORK_ITEMS, workId } from '../../data/workItems';
import { copyText } from '../../browserSharing';
import { WorkStory } from '../WorkStory';
import { WorkStoryEnding } from '../WorkStoryEnding';
import { IodineSession, type IodinePhase } from '../showcase/iodine-session';
import { IodineDemo } from '../showcase/IodineDemo';
import { RequestWaterfall } from './RequestWaterfall';
import { IodineCaseOpening } from './CaseOpening';
import { ScopedApprovals } from '../showcase/ScopedApprovals';
import { ControlIcon } from '../ControlIcon';
import { NextCase } from './NextCase';
import { CasePageFrame } from './CasePageFrame';
import { stories } from './caseStories';
import { QuakeCaseOpening } from './QuakeCaseOpening';
import { QuakeWalkthrough } from './QuakeWalkthrough';
import './quake-walkthrough.css';
import { evidenceHref, portfolioPath, storyHref, type StoryId } from './storyRoutes';
import './creative.css';
import './case-continuity.css';
import './next-case.css';
import type { EvidenceFrame } from './evidenceNavigation';

export function StoryPage({
  id,
  frame,
  returnToPortfolio,
  openRelatedWork,
  onNextCase,
  viaMeanwhile,
  initialUrl,
}: {
  id: StoryId;
  frame?: EvidenceFrame;
  returnToPortfolio?: () => void;
  onNextCase?: React.MouseEventHandler<HTMLAnchorElement>;
  viaMeanwhile?: boolean;
  openRelatedWork?: (event: React.MouseEvent<HTMLAnchorElement>) => void;
  initialUrl?: URL;
}) {
  const item = WORK_ITEMS.find((candidate) => workId(candidate) === id)!;
  const story = stories[id];
  const { pathname, origin, search } = initialUrl ?? location;
  const workIndex = initialUrl ? '/work/' : indexHref();
  const fromIndex = !initialUrl && Boolean(workOrigin());
  const root = portfolioPath(pathname);
  const [phase, setPhase] = useState<IodinePhase>(() =>
    new URLSearchParams(search).get('edit') === 'restored' ? 'restored' : 'edited',
  );
  const [agency, setAgency] = useState<'USGS' | 'EMSC'>(() =>
    new URLSearchParams(search).get('agency') === 'EMSC' ? 'EMSC' : 'USGS',
  );
  const [share, setShare] = useState<'idle' | 'copied' | 'failed'>('idle');
  const evidenceState = {
    edit: id === 'iodine' ? phase : undefined,
    agency: id === 'everythingisfine' ? agency : undefined,
  };
  const shareUrl = new URL(evidenceHref(id, evidenceState, pathname), origin).href;
  const browserUrl = root === pathname ? storyHref(id, evidenceState, pathname) : shareUrl;
  useEffect(() => {
    document.title = story.title + ' | Aiden Jang';
  }, [story.title]);
  useEffect(() => {
    history.replaceState(history.state, '', browserUrl);
    setShare('idle');
  }, [browserUrl, shareUrl]);
  const relatedWork =
    story.next === 'publisher-account-migrations' ||
    story.next === 'monolith-django-rest-react-rewrite';
  const next = relatedWork
    ? root + '#work/' + story.next
    : evidenceHref(story.next, undefined, pathname);
  const section =
    id === 'ad-slot-details-120-1-api-call'
      ? '#sec-experience'
      : id === 'iodine'
        ? '#project-iodine'
        : '#project-everythingisfine';
  const returnClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (
      !returnToPortfolio ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    )
      return;
    event.preventDefault();
    returnToPortfolio();
  };
  const shareControl = (
    <div className="creative-case-share">
      <button type="button" onClick={() => void copyText(shareUrl).then(setShare)}>
        {id === 'iodine' && <ControlIcon name="link" />}
        {share === 'copied' ? 'Link copied' : id === 'iodine' ? 'Copy link' : 'Copy evidence link'}
      </button>
      {share === 'failed' && (
        <input
          aria-label="Evidence link"
          value={shareUrl}
          readOnly
          onFocus={(event) => event.currentTarget.select()}
        />
      )}
    </div>
  );
  return (
    <IodineSession.Provider value={{ phase, setPhase }}>
      <CasePageFrame
        id={id}
        fromIndex={fromIndex}
        previous={
          viaMeanwhile
            ? {
                href: history.state.previousCase,
                onClick: (e) => {
                  if (plainClick(e)) {
                    e.preventDefault();
                    history.back();
                  }
                },
              }
            : undefined
        }
        backHref={fromIndex ? workIndex : root + section}
        onBack={fromIndex ? followWorkIndex : returnClick}
      >
        {id === 'everythingisfine' ? (
          <QuakeCaseOpening agency={agency} onSelect={setAgency} frame={frame} />
        ) : id === 'iodine' ? (
          <IodineCaseOpening
            role={stories.iodine.role}
            restored={phase === 'restored'}
            onToggleEdit={() => setPhase(phase === 'restored' ? 'edited' : 'restored')}
          />
        ) : (
          <RequestWaterfall interactive={!initialUrl} />
        )}
        {id === 'iodine' ? (
          <div className="iodine-recording-tools">
            <details className="iodine-case-screenshot">
              <summary>Editor recording</summary>
              <IodineDemo />
            </details>
            {shareControl}
          </div>
        ) : (
          shareControl
        )}
        {id === 'iodine' && <ScopedApprovals />}
        {id === 'everythingisfine' && <QuakeWalkthrough />}
        <WorkStory item={item} />
        <WorkStoryEnding item={item} compact />
        <NextCase
          id={id}
          href={next}
          onClick={(event) => {
            if (id === 'everythingisfine') onNextCase?.(event);
            if (id === 'ad-slot-details-120-1-api-call') openRelatedWork?.(event);
            followRelatedStory(event);
          }}
        />
        <footer className="creative-case-footer">
          <a href={root + section} onClick={returnClick}>
            <ControlIcon name="arrow" /> Portfolio
          </a>
          <a href={workIndex} onClick={followWorkIndex}>
            Work index
          </a>
          <a href={root + '#sec-contact'}>Contact Aiden</a>
        </footer>
      </CasePageFrame>
    </IodineSession.Provider>
  );
}
