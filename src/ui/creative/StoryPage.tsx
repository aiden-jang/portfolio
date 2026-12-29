import { followWorkIndex, indexHref, plainClick, workOrigin } from '../workIndexNavigation';
import { useEffect, useState } from 'react';
import { WORK_ITEMS, workId } from '../../data/workItems';
import { copyText } from '../../browserSharing';
import { WorkStory } from '../WorkStory';
import { WorkStoryEnding } from '../WorkStoryEnding';
import { IodineSession, type IodinePhase } from '../showcase/iodine-session';
import { IodineDemo } from '../showcase/IodineDemo';
import { EngineeringPage } from './EngineeringPage';
import { IodineCaseOpening } from './CaseOpening';
import { ScopedApprovals } from '../showcase/ScopedApprovals';
import { ControlIcon } from '../ControlIcon';
import { NextCase } from './NextCase';
import { CasePageFrame } from './CasePageFrame';
import { stories } from './caseStories';
import { QuakeCaseOpening } from './QuakeCaseOpening';
import { QuakeWalkthrough } from './QuakeWalkthrough';
import './quake-walkthrough.css';
import {
  evidenceHref,
  portfolioPath,
  signalSections,
  storyHref,
  type StoryId,
  type FeaturedStory,
} from './storyRoutes';
import './creative.css';
import './case-continuity.css';
import './next-case.css';
import './engineering-preview.css';
import type { EvidenceFrame } from './evidenceNavigation';

type StoryProps = {
  id: StoryId;
  frame?: EvidenceFrame;
  returnToPortfolio?: () => void;
  onNextCase?: React.MouseEventHandler<HTMLAnchorElement>;
  previous?: { id: FeaturedStory; href: string };
  initialUrl?: URL;
};

export function StoryPage(props: StoryProps) {
  const { id } = props;
  if (id !== 'iodine' && id !== 'meanwhile') return <EngineeringPage {...props} id={id} />;
  return <ProjectCase {...props} id={id} />;
}

function ProjectCase({
  id,
  frame,
  returnToPortfolio,
  onNextCase,
  initialUrl,
}: StoryProps & { id: 'iodine' | 'meanwhile' }) {
  const item = WORK_ITEMS.find((candidate) => workId(candidate) === id)!;
  const story = stories[id];
  const { pathname, origin, search } = initialUrl ?? location;
  const workIndex = initialUrl ? '/#projects' : indexHref('projects');
  const collectionLabel = workIndex.startsWith('/#engineering') ? 'Engineering' : 'Projects';
  const fromProject = !initialUrl && history.state?.fromProject;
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
    agency: id === 'meanwhile' ? agency : undefined,
  };
  const shareUrl = new URL(evidenceHref(id, evidenceState, pathname), origin).href;
  const browserUrl = root === pathname ? storyHref(id, evidenceState, pathname) : shareUrl;
  useEffect(() => {
    const label = fromProject
      ? id === 'iodine'
        ? 'Command approvals'
        : 'Matching rules'
      : story.title;
    document.title = label + ' | Aiden Jang';
  }, [story.title, id, fromProject]);
  useEffect(() => {
    history.replaceState(history.state, '', browserUrl);
    setShare('idle');
  }, [browserUrl, shareUrl]);
  const next = evidenceHref(story.next, undefined, pathname);
  const section = signalSections[id];
  const returnClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (!returnToPortfolio || !plainClick(event)) return;
    event.preventDefault();
    returnToPortfolio();
  };
  const deepDive = id === 'iodine' ? <ScopedApprovals /> : <QuakeWalkthrough />;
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
        continuation={fromProject}
        backLabel={fromProject ? 'Overview' : fromIndex ? collectionLabel : 'Portfolio'}
        backHref={fromProject ? '/work/' + id + '/' : fromIndex ? workIndex : root + section}
        onBack={
          fromProject
            ? (event) => {
                if (plainClick(event)) {
                  event.preventDefault();
                  history.back();
                }
              }
            : fromIndex
              ? followWorkIndex
              : returnClick
        }
      >
        {!fromProject &&
          (id === 'meanwhile' ? (
            <QuakeCaseOpening agency={agency} onSelect={setAgency} frame={frame} />
          ) : (
            <IodineCaseOpening
              role={story.role}
              restored={phase === 'restored'}
              onToggleEdit={() => setPhase(phase === 'restored' ? 'edited' : 'restored')}
            />
          ))}
        {fromProject && deepDive}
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
        {!fromProject && deepDive}
        <WorkStory item={item} />
        <WorkStoryEnding item={item} compact />
        <NextCase id={id} href={next} onClick={onNextCase} continuation={fromProject} />
        <footer className="creative-case-footer">
          <a href={root + section} onClick={returnClick}>
            <ControlIcon name="arrow" /> Portfolio
          </a>
          <a href={workIndex} onClick={followWorkIndex}>
            {collectionLabel}
          </a>
          <a href={root + signalSections.contact}>Contact Aiden</a>
        </footer>
      </CasePageFrame>
    </IodineSession.Provider>
  );
}
