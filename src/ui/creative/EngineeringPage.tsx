import { resumeHref } from '../../data/contact';
import { useEffect, useState, type CSSProperties, type MouseEventHandler } from 'react';
import { copyText } from '../../browserSharing';
import { engineeringCases } from '../../data/engineeringCases';
import { engineeringTitles } from '../../data/engineeringTitles';
import { WORK_ITEMS, workId } from '../../data/workItems';
import { CareerEvidence } from '../CareerEvidence';
import { ControlIcon } from '../ControlIcon';
import { PublisherMigrationOpening } from '../PublisherMigrationOpening';
import { PublisherRewriteOpening } from '../PublisherRewriteOpening';
import { followWorkIndex, indexHref, plainClick, workOrigin } from '../workIndexNavigation';
import { stories } from './caseStories';
import { batchingStory } from './evidenceNavigation';
import { NextCase } from './NextCase';
import { RequestComparison } from './RequestComparison';
import {
  evidenceHref,
  portfolioPath,
  signalSections,
  type EngineeringId,
  type FeaturedStory,
} from './storyRoutes';
import ExportHistory from './ExportHistory';
import SponsorshipPrice from './SponsorshipPrice';
import UploadRecovery from './UploadRecovery';
import './engineering-page.css';
import './engineering-scenes.css';
import { CaseOpening } from './CaseScene';
import { caseScenes } from '../../data/caseScenes';

type Props = {
  id: EngineeringId;
  initialUrl?: URL;
  returnToPortfolio?: () => void;
  previous?: { id: FeaturedStory; href: string };
  onNextCase?: MouseEventHandler<HTMLAnchorElement>;
};

// Keep the example in the first frame so a page transition never captures an empty panel.
const examples = {
  cerberus: { title: 'Export history', Component: ExportHistory },
  liveslides: { title: 'Upload recovery', Component: UploadRecovery },
  'sales-pricing': { title: 'Sponsorship pricing', Component: SponsorshipPrice },
};

function Demo({ id, interactive }: { id: EngineeringId; interactive: boolean }) {
  switch (id) {
    case 'cerberus':
    case 'liveslides':
    case 'sales-pricing': {
      const { title, Component } = examples[id];
      return (
        <section className="case-example" aria-label={title}>
          <Component />
        </section>
      );
    }
    case batchingStory:
      return <RequestComparison interactive={interactive} />;
    case 'publisher-account-migrations':
      return <PublisherMigrationOpening />;
    case 'monolith-django-rest-react-rewrite':
      return <PublisherRewriteOpening />;
    default:
      return <CareerEvidence id={id} />;
  }
}

function ShareCase({ url }: { url: string }) {
  const [status, setStatus] = useState<'idle' | 'copied' | 'failed'>('idle');
  useEffect(() => {
    if (status !== 'copied') return;
    const timer = window.setTimeout(() => setStatus('idle'), 2300);
    return () => window.clearTimeout(timer);
  }, [status]);
  return (
    <div className="case-link-tools">
      <button type="button" aria-live="polite" onClick={() => void copyText(url).then(setStatus)}>
        <ControlIcon name="link" />
        {status === 'copied' ? 'Link copied' : 'Share'}
      </button>
      {status === 'failed' && (
        <div role="status">
          Copy the link
          <input
            aria-label="Evidence link"
            value={url}
            readOnly
            onFocus={(e) => e.currentTarget.select()}
            onClick={(e) => e.currentTarget.select()}
          />
          <button type="button" onClick={() => setStatus('idle')}>
            Close
          </button>
        </div>
      )}
    </div>
  );
}

export function EngineeringPage({
  id,
  initialUrl,
  returnToPortfolio,
  previous,
  onNextCase,
}: Props) {
  const story = engineeringCases[id];
  const item = WORK_ITEMS.find((entry) => workId(entry) === id)!;
  const { pathname, origin } = initialUrl ?? location;
  const root = portfolioPath(pathname);
  const href = evidenceHref(id, undefined, pathname);
  const workIndex = initialUrl ? '/#engineering' : indexHref('engineering');
  const collectionLabel = workIndex.startsWith('/#engineering') ? 'Engineering' : 'Projects';
  const fromSearch = !initialUrl && returnToPortfolio && history.state?.caseSearch;
  const fromIndex = !fromSearch && !initialUrl && !!workOrigin();
  const title = id === batchingStory ? stories[id].title : engineeringTitles[id];
  const fromProject = !initialUrl && id === batchingStory && history.state?.fromProject;
  const back = fromProject
    ? '/work/request-batching/'
    : (previous?.href ?? (fromIndex ? workIndex : root + signalSections.experience));
  const backLabel = fromProject
    ? 'Overview'
    : previous
      ? previous.id === 'meanwhile'
        ? 'Meanwhile'
        : previous.id === 'iodine'
          ? 'Iodine'
          : 'Ad Slot Details'
      : fromSearch
        ? 'Search'
        : fromIndex
          ? collectionLabel
          : 'Experience';
  const next = evidenceHref(story.next, undefined, pathname);
  const scene = caseScenes[id];
  const number = Object.keys(engineeringCases).indexOf(id) + 1;
  useEffect(() => {
    document.title = title + ' | Aiden Jang';
  }, [title]);
  const onBack: MouseEventHandler<HTMLAnchorElement> = (event) => {
    if (!plainClick(event)) return;
    if (previous || fromProject) {
      event.preventDefault();
      history.back();
    } else if (fromIndex) followWorkIndex(event);
    else if (returnToPortfolio) {
      event.preventDefault();
      returnToPortfolio();
    }
  };
  return (
    <div
      className="creative-case engineering-case"
      data-case={id}
      data-opening="engineering"
      data-reader="engineering"
      data-scene={scene.key}
      style={
        {
          '--case-tone': story.tint,
          '--case-bg': story.base,
          '--case-glow': story.glow,
        } as CSSProperties
      }
    >
      <header className="creative-case-nav">
        <a href={back} onClick={onBack}>
          <ControlIcon name="arrow" /> {backLabel}
        </a>
        <span className="case-opening-label">
          <span>{String(number).padStart(2, '0')}</span>
          <i aria-hidden="true" />
          {Object.keys(engineeringCases).length}
        </span>
        <ShareCase url={new URL(href, origin).href} />
      </header>
      <main className="creative-case-content">
        <CaseOpening scene={scene} company={story.company}>
          {fromProject ? (
            <RequestComparison startBatched />
          ) : (
            <Demo id={id} interactive={!initialUrl} />
          )}
        </CaseOpening>
        <div className="case-notes work-story" id="case-notes" tabIndex={-1}>
          {story.notes.map(([heading, copy]) => (
            <section key={heading}>
              <h2>{heading}</h2>
              <p>{copy}</p>
            </section>
          ))}
        </div>
        <details className="case-implementation">
          <summary>Engineering details</summary>
          <p className="case-stack">{item.stack?.join(' · ')}</p>
          {item.body.map((text) => (
            <p key={text}>{text}</p>
          ))}
        </details>
        {id === batchingStory ? (
          <NextCase id={id} href={next} onClick={onNextCase} continuation={fromProject} />
        ) : (
          <aside className="creative-case-next engineering-continue">
            <a href={next} onClick={onNextCase}>
              <span>Next case study</span>
              <strong>
                {caseScenes[story.next].title} <ControlIcon name="arrow" />
              </strong>
            </a>
          </aside>
        )}
        <footer className="creative-case-footer">
          <a
            href={root + signalSections.experience}
            onClick={(e) => {
              if (returnToPortfolio && plainClick(e)) {
                e.preventDefault();
                returnToPortfolio();
              }
            }}
          >
            <ControlIcon name="arrow" /> Portfolio
          </a>
          <a href={workIndex} onClick={followWorkIndex}>
            {collectionLabel}
          </a>
          <a href={root + signalSections.contact}>Contact Aiden</a>
          <a href={resumeHref}>Résumé</a>
        </footer>
      </main>
    </div>
  );
}
