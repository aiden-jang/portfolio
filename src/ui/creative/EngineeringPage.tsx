import { resumeHref } from '../../data/contact';
import {
  lazy,
  Suspense,
  useEffect,
  useState,
  type CSSProperties,
  type MouseEventHandler,
} from 'react';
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
import './engineering-page.css';

type Props = {
  id: EngineeringId;
  initialUrl?: URL;
  returnToPortfolio?: () => void;
  previous?: { id: FeaturedStory; href: string };
  onNextCase?: MouseEventHandler<HTMLAnchorElement>;
};

function loadExample(load: () => Promise<{ default: () => React.JSX.Element }>) {
  return lazy(() =>
    load().catch(() => ({
      default: () => <p role="status">The example couldn’t load. Reload the page to try again.</p>,
    })),
  );
}

const examples = {
  cerberus: { title: 'Export history', Component: loadExample(() => import('./ExportHistory')) },
  liveslides: {
    title: 'Upload recovery',
    Component: loadExample(() => import('./UploadRecovery')),
  },
  'sales-pricing': {
    title: 'Sponsorship pricing',
    Component: loadExample(() => import('./SponsorshipPrice')),
  },
};

function Demo({ id, interactive }: { id: EngineeringId; interactive: boolean }) {
  switch (id) {
    case 'cerberus':
    case 'liveslides':
    case 'sales-pricing': {
      if (!interactive) return null;
      const { title, Component } = examples[id];
      return (
        <section className="case-example" aria-label={title}>
          <div className="cap">
            {title}
            <span>Illustrative example</span>
          </div>
          <div className="play">
            <Suspense fallback={<p role="status">Loading example…</p>}>
              <Component />
            </Suspense>
          </div>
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
  const workIndex = initialUrl ? '/work/' : indexHref();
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
          ? 'Work index'
          : 'Experience';
  const next = evidenceHref(story.next, undefined, pathname);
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
        <span className="case-opening-label">{story.label}</span>
        <ShareCase url={new URL(href, origin).href} />
      </header>
      <main className="creative-case-content">
        <header className="creative-case-heading">
          <div>
            <small>
              <span>{story.company}</span> <span>{story.area}</span>
            </small>
            <h1 tabIndex={-1}>
              {story.headline[0]} <br />
              <em>{story.headline[1]}</em>
            </h1>
          </div>
          <p>
            {story.intro}
            <span className="case-stack">{item.stack?.join(' · ')}</span>
          </p>
        </header>

        <div id="demo">
          <Demo id={id} interactive={!initialUrl} />
        </div>
        <div className="case-notes work-story">
          {story.notes.map(([heading, copy]) => (
            <section key={heading}>
              <h2>{heading}</h2>
              <p>{copy}</p>
            </section>
          ))}
        </div>
        <details className="case-implementation">
          <summary>Engineering details</summary>
          {item.body.map((text) => (
            <p key={text}>{text}</p>
          ))}
        </details>
        {id === batchingStory ? (
          <NextCase id={id} href={next} onClick={onNextCase} />
        ) : (
          <aside className="creative-case-next engineering-continue">
            <a href={next} onClick={onNextCase}>
              <span>Next case study</span>
              <strong>
                {engineeringCases[story.next].label} <ControlIcon name="arrow" />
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
            Work index
          </a>
          <a href={root + signalSections.contact}>Contact Aiden</a>
          <a href={resumeHref}>Résumé</a>
        </footer>
      </main>
    </div>
  );
}
