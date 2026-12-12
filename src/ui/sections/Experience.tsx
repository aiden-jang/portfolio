import { useRef } from 'react';
import { BatchingSpread } from './BatchingSpread';
import { workId } from '../../data/workItems';
import { experience } from '../../data/workBrowsing';
import './experience.css';
import './experience-fullscreen.css';
import type { WorkDetail } from '../../types';
import { Section } from './shared';
import { ControlIcon } from '../ControlIcon';

type Outcome = { figure: string; label: string; title: string; detail: string };
const WORK_OUTCOMES: Record<string, Outcome> = {
  'monolith-django-rest-react-rewrite': {
    figure: '30,000+',
    label: 'newsletters served',
    title: 'Replaced a live PHP backend',
    detail:
      'Two engineers, six months. I built the data models, API serializers and React components.',
  },
  'agentic-ai-playwright-framework': {
    figure: 'Playwright',
    label: 'first automated coverage',
    title: 'Tests that keep up with a rewrite',
    detail: 'Playwright agents plan, generate and repair tests during the UI rewrite.',
  },
  'sponsorships-audience-extension-blackout-periods': {
    figure: '100M+',
    label: 'weekly Sponsorships impressions',
    title: 'Publisher controls',
    detail: 'I built scheduling and demand controls for publishers including The Washington Post.',
  },
  'creative-mapping-v2': {
    figure: 'Schema → UI',
    label: 'full ownership',
    title: 'Creative Mapping v2',
    detail: 'MySQL, REST, and Angular targeting controls for publisher ops.',
  },
  'google-ad-manager-native-integration': {
    figure: 'From scratch',
    label: 'integration',
    title: 'Google Ad Manager native ads',
    detail: 'Endpoints, geo-targeting and Native support in the XML delivery pipeline.',
  },
  'publisher-account-migrations': {
    figure: '13',
    label: 'publisher migrations',
    title: 'Moving live data safely',
    detail:
      'I moved inventory, campaigns and permissions together so a failed transfer could roll back.',
  },
};

const HOME_OUTCOMES: Record<string, Outcome> = {
  'monolith-django-rest-react-rewrite': {
    figure: '30,000+',
    label: 'active newsletters',
    title: 'Replacing a live PHP backend',
    detail: 'Two of us rebuilt publisher onboarding with Django and React in six months.',
  },
  'sponsorships-audience-extension-blackout-periods': {
    figure: '100M+',
    label: 'weekly impressions',
    title: 'Scheduling sponsored ads',
    detail: 'I built scheduling tools for publishers including The Washington Post.',
  },
  'publisher-account-migrations': {
    figure: '13',
    label: 'publisher migrations',
    title: 'Migrating publisher accounts',
    detail: 'I wrote migration scripts for publishers including BuzzFeed and Dotdash Meredith.',
  },
  'agentic-ai-playwright-framework': {
    figure: 'Playwright',
    label: 'Zeta Global',
    title: 'Tests that adapt to UI changes',
    detail: 'Agents plan, write and repair tests during the move to React.',
  },
  'creative-mapping-v2': {
    figure: 'Creative Mapping',
    label: 'LiveIntent',
    title: 'An editor for ad placements',
    detail: 'I built the MySQL schema, REST API and Angular editor.',
  },
  'google-ad-manager-native-integration': {
    figure: 'Ad Manager',
    label: 'LiveIntent',
    title: 'Serving native ads',
    detail: 'I connected Google Ad Manager to the XML delivery pipeline.',
  },
};

const ROLES = [
  {
    company: 'Zeta Global',
    roles: [{ title: 'Software Engineer', period: '2024–present' }],
  },
  {
    company: 'LiveIntent',
    roles: [
      { title: 'Software Engineer', period: '2023–2024' },
      { title: 'Associate Software Engineer', period: '2022–2023' },
    ],
  },
];

type Props = {
  onOpen: (item: WorkDetail, el: HTMLElement) => void;
};

const { lead, supporting, additional } = experience;

export function ExperienceSection({ onOpen }: Props) {
  const lane = useRef<HTMLDivElement>(null);
  return (
    <Section id="sec-experience" side="left" desktopVertical="top" mobileVertical="top">
      <div data-nosnippet className="experience-content pointer-events-auto">
        <header className="experience-opening">
          <h2>Experience</h2>
          <ExperienceRoles />
        </header>
        {lead && (
          <div className="batch-lane batch-print-lane" id="batching-study" ref={lane}>
            <article
              className="experience-lead batch-print-sheet"
              data-study-pin
              aria-labelledby="experience-lead-title"
            >
              <BatchingSpread lane={lane} />
            </article>
          </div>
        )}
        <div className="experience-followup">
          <h3>Engineering work</h3>
          <ExperienceOutcomes onOpen={onOpen} home />
          <MoreEngineeringWork onOpen={onOpen} home />
        </div>
      </div>
    </Section>
  );
}

export function ExperienceRoles() {
  return (
    <div className="experience-history">
      <ol role="list">
        {ROLES.map(({ company, roles }) => (
          <li key={company} className="experience-employer">
            <strong>{company}</strong>
            <ol className="experience-roles" role="list">
              {roles.map(({ title, period }) => (
                <li key={period}>
                  <span>{title}</span>
                  <span className="experience-period">{period}</span>
                </li>
              ))}
            </ol>
          </li>
        ))}
      </ol>
    </div>
  );
}

type StoriesProps = Props & { home?: boolean };

export function ExperienceOutcomes({ onOpen, home }: StoriesProps) {
  return supporting.map((item) => (
    <HighlightRow key={item.title} item={item} onOpen={onOpen} home={home} />
  ));
}

export function MoreEngineeringWork({ onOpen, home }: StoriesProps) {
  if (!additional.length) return null;
  return (
    <details className="experience-more">
      <summary>
        {home && additional.length === 3 ? 'Three more stories' : 'More engineering work'}{' '}
        <span aria-hidden="true">+</span>
      </summary>
      {additional.map((item) => (
        <HighlightRow key={item.title} item={item} onOpen={onOpen} home={home} />
      ))}
    </details>
  );
}

function HighlightRow({ item, onOpen, home }: { item: WorkDetail } & StoriesProps) {
  const id = workId(item);
  const outcome = (home ? HOME_OUTCOMES : WORK_OUTCOMES)[id];
  return (
    <button
      type="button"
      onClick={(event) => onOpen(item, event.currentTarget)}
      data-work-row={id}
      className={`experience-outcome${id === 'agentic-ai-playwright-framework' ? ' experience-outcome-qualitative' : ''}`}
    >
      {outcome ? (
        <>
          <span className="experience-figure">
            <strong>{outcome.figure}</strong>
            <span>{outcome.label}</span>
          </span>
          <span className="experience-story">
            <strong>{outcome.title}</strong>
            <span>{outcome.detail}</span>
          </span>
        </>
      ) : (
        <span className="experience-story">{item.summary}</span>
      )}
      <ControlIcon name="arrow" className="experience-arrow" />
    </button>
  );
}
