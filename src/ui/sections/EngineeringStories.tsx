import {
  useContext,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { batchingStory, experience } from '../../data/workBrowsing';
import { workId } from '../../data/workItems';
import { ControlIcon } from '../ControlIcon';
import { OpenEvidence } from '../creative/evidenceNavigation';
import { caseSlugs, evidenceHref, type EngineeringId } from '../creative/storyRoutes';
import { followWorkRow, openWorkRow, plainClick } from '../workIndexNavigation';
import './engineering-stories.css';

type Preview = {
  label: string;
  detail: string;
  title: string;
  summary: string;
  action: string;
  accent: string;
};

const previews = {
  [batchingStory]: {
    label: 'Ad Slot Details',
    detail: '120 requests became one',
    title: '21 seconds to 6',
    summary:
      'I batched the requests for linked line items. The page loaded in 6 seconds instead of 21 in a recorded comparison.',
    action: 'Replay the waterfall',
    accent: '#9fe6d4',
  },
  'monolith-django-rest-react-rewrite': {
    label: 'Publisher platform',
    detail: '45,000+ active newsletters',
    title: 'Migrating sponsorship inventory',
    summary:
      'I changed where sponsorship inventory was stored while keeping live campaign targeting and the ad-serving export intact.',
    action: 'Trace an inventory edit',
    accent: '#a3e9d7',
  },
  'sponsorships-audience-extension-blackout-periods': {
    label: 'Sponsorships',
    detail: 'Up to 35 newsletters',
    title: 'Leading Direct Sold Sponsorships',
    summary:
      'I led newsletter targeting, line-item budgets, Creative Scheduling, and Sales Pricing from design through rollout.',
    action: 'Explore Sponsorships',
    accent: '#ffca91',
  },
  'sales-pricing': {
    label: 'Sales Pricing',
    detail: 'Design through rollout',
    title: 'Designing pricing for sponsorships',
    summary:
      'I wrote the pricing design, scoped the API and UI work for teammates, led the rollout, and provided the export fields Reporting needed.',
    action: 'Read the case study',
    accent: '#ffd5aa',
  },
  liveslides: {
    label: 'LiveClicker',
    detail: 'Vendor integration and upload recovery',
    title: 'Integrating LiveClicker',
    summary:
      'I led the LiveSlides integration, built the Django preview APIs, and made redirected uploads recover within a fixed time budget.',
    action: 'Read the case study',
    accent: '#d0c4f1',
  },
  cerberus: {
    label: 'Cerberus',
    detail: 'XML and ad-serving diagnostics',
    title: 'Tracing XML changes and ad serving',
    summary:
      'I built an internal tool that traces entity changes across XML exports, reuses snapshots, and shows the evidence behind SSP test decisions.',
    action: 'Read the case study',
    accent: '#b8e4ef',
  },
  'publisher-account-migrations': {
    label: 'Publisher migrations',
    detail: '13 account migrations',
    title: 'Moving accounts safely',
    summary:
      'Inventory, campaigns and permissions have to move together. Interrupt the transfer to see a rollback.',
    action: 'Run a migration',
    accent: '#acedd3',
  },
  'agentic-ai-playwright-framework': {
    label: 'Playwright',
    detail: 'Automated test repair',
    title: 'Tests that adapt',
    summary: 'Changing one button label breaks the test. See how an agent repairs the selector.',
    action: 'Repair a test',
    accent: '#ffb982',
  },
  'creative-mapping-v2': {
    label: 'Creative Mapping',
    detail: 'Newsletter ad placements',
    title: 'Choosing where ads go',
    summary:
      'The editor connects placement choices to the ad delivery system. Move the creative between two slots.',
    action: 'Move an ad',
    accent: '#ffcb88',
  },
  'google-ad-manager-native-integration': {
    label: 'Native ads',
    detail: 'Google Ad Manager targeting',
    title: 'A rule across the river',
    summary: 'The same newsletter reaches two states. Only readers in New York should see the ad.',
    action: 'Switch locations',
    accent: '#99e6df',
  },
} satisfies Record<EngineeringId, Preview>;

function isEngineeringId(id: string): id is EngineeringId {
  return Object.hasOwn(previews, id);
}

const items = [...experience.supporting, ...experience.additional];
const employers = new Map(
  [...items, ...(experience.lead ? [experience.lead] : [])].map((item) => [
    workId(item),
    item.context.split(' · ')[0],
  ]),
);
const rest = items.map(workId).filter(isEngineeringId);
const workOrder: EngineeringId[] = [batchingStory, ...rest];
const homeOrder: EngineeringId[] = [...rest, batchingStory];

function appearance(id: EngineeringId) {
  return { '--story-accent': previews[id].accent } as CSSProperties;
}

function art(id: EngineeringId) {
  if (id === 'sales-pricing' || id === 'cerberus') return '/projects/' + id + '-share.jpg';
  return '/cases/art/' + (id === 'liveslides' ? 'creative-mapping' : caseSlugs[id]) + '.svg';
}

export function EngineeringStories({ indexRoles }: { indexRoles?: ReactNode }) {
  const work = indexRoles !== undefined;
  const ids = work ? workOrder : homeOrder;
  const [active, select] = useState(ids[0]);
  const selectedRow = useRef<HTMLAnchorElement>(null);
  const openEvidence = useContext(OpenEvidence);
  const selected = previews[active];

  function openPreview(event: MouseEvent<HTMLAnchorElement>) {
    if (!work) return openEvidence?.(event, active);
    // Remember the story row, which also exists when returning on a narrow screen.
    if (!plainClick(event) || !selectedRow.current) return;
    event.preventDefault();
    openWorkRow(selectedRow.current, event.currentTarget.href);
  }

  const poster = (
    <a
      className="engineering-preview"
      href={evidenceHref(active, undefined, '/')}
      data-preview={active}
      aria-label={selected.action + ' — ' + selected.label}
      style={appearance(active)}
      tabIndex={-1}
      onClick={openPreview}
    >
      <span className="engineering-art">
        <img key={active} alt="" src={art(active)} loading="lazy" width={600} height={480} />
      </span>
      {!work && (
        <div className="engineering-caption">
          <small>{employers.get(active)}</small>
          <strong>{selected.title}</strong>
          <p>{selected.summary}</p>
          <span>
            {selected.action} <ControlIcon name="arrow" />
          </span>
        </div>
      )}
    </a>
  );
  const rows = (
    <div className="engineering-stories">
      {ids.map((id) => (
        <a
          className="experience-outcome"
          key={id}
          ref={id === active ? selectedRow : undefined}
          data-work-row={work && id === batchingStory ? 'request-batching' : id}
          data-selected={id === active || undefined}
          href={evidenceHref(id, undefined, '/')}
          style={appearance(id)}
          onFocus={() => select(id)}
          onPointerEnter={(event) => {
            if (event.pointerType !== 'touch') select(id);
          }}
          onClick={work ? followWorkRow : (event) => openEvidence?.(event, id)}
        >
          <img
            className="experience-figure"
            src={art(id)}
            alt=""
            width={600}
            height={480}
            loading="lazy"
          />
          <span className="experience-story">
            <strong>{previews[id].label}</strong>
            <span>{previews[id].detail}</span>
          </span>
          <ControlIcon name="arrow" className="experience-arrow" />
        </a>
      ))}
    </div>
  );
  if (work)
    return (
      <div className="index-history">
        <div className="index-roles">
          {indexRoles}
          {poster}
        </div>
        {rows}
      </div>
    );
  return (
    <div className="experience-followup">
      <header className="engineering-heading">
        <h3>Engineering work</h3>
        <small>{ids.length} stories</small>
      </header>
      <div className="engineering-layout">
        {poster}
        {rows}
      </div>
    </div>
  );
}
