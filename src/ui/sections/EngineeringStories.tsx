import { useContext, useState, type CSSProperties, type MouseEvent, type ReactNode } from 'react';
import { batchingStory, experience } from '../../data/workBrowsing';
import { workId } from '../../data/workItems';
import { ControlIcon } from '../ControlIcon';
import { OpenEvidence } from '../creative/evidenceNavigation';
import { caseSlugs, evidenceHref, type EngineeringId } from '../creative/storyRoutes';
import { followWorkRow } from '../workIndexNavigation';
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
    title: 'About 60 seconds to 2',
    summary:
      'I batched linked line-item requests, cutting page load time from about 60 seconds to 2 seconds.',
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
    detail: 'Pricing separate from delivery',
    title: 'Designing pricing for sponsorships',
    summary:
      'I wrote the pricing design, scoped the API and UI work for teammates, led the rollout, and provided the export fields Reporting needed.',
    action: 'Compare prices',
    accent: '#ffd5aa',
  },
  liveslides: {
    label: 'LiveClicker',
    detail: 'Recovering a redirected upload',
    title: 'Integrating LiveClicker',
    summary:
      'I led the LiveSlides integration, built the Django preview APIs, and made redirected uploads recover within a fixed time budget.',
    action: 'Replay the redirect',
    accent: '#d0c4f1',
  },
  cerberus: {
    label: 'Cerberus',
    detail: 'Tracing a missing ad',
    title: 'Tracing XML changes and ad serving',
    summary:
      'I built an internal tool that traces entity changes across XML exports, reuses snapshots, and shows the evidence behind SSP test decisions.',
    action: 'Trace the change',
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

const indexTitles: Record<EngineeringId, string> = {
  [batchingStory]: '~60s → 2s',
  'monolith-django-rest-react-rewrite': 'Moving live inventory',
  'sponsorships-audience-extension-blackout-periods': '35 newsletters',
  'sales-pricing': 'Same delivery, new price',
  liveslides: 'Retry an upload',
  cerberus: 'The missing ad',
  'publisher-account-migrations': '13 migrations',
  'agentic-ai-playwright-framework': 'Repairing a failed test',
  'creative-mapping-v2': 'Mapping ad slots',
  'google-ad-manager-native-integration': 'Location targeting',
};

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
  if (id === 'sales-pricing' || id === 'cerberus' || id === 'liveslides')
    return '/projects/' + id + '-share.jpg';
  return '/cases/art/' + caseSlugs[id] + '.svg';
}

export function EngineeringStories({ indexRoles }: { indexRoles?: ReactNode }) {
  const work = indexRoles !== undefined;
  const ids = work ? workOrder : homeOrder;
  const [active, select] = useState(() => {
    const place = work && typeof history !== 'undefined' && history.state?.workIndexPlace;
    return place?.preview && isEngineeringId(place.row) ? (place.row as EngineeringId) : ids[0];
  });
  const openEvidence = useContext(OpenEvidence);
  const selected = previews[active];

  function openPreview(event: MouseEvent<HTMLAnchorElement>) {
    if (work) followWorkRow(event);
    else openEvidence?.(event, active);
  }

  function step(delta: number) {
    select((current) => ids[(ids.indexOf(current) + delta + ids.length) % ids.length]);
  }

  const poster = (
    <a
      className="engineering-preview"
      href={evidenceHref(active, undefined, '/')}
      data-preview={active}
      data-work-preview={
        work ? (active === batchingStory ? 'request-batching' : active) : undefined
      }
      aria-label={selected.action + ' — ' + selected.label}
      style={appearance(active)}
      tabIndex={work ? undefined : -1}
      onClick={openPreview}
    >
      {work && (
        <span className="preview-copy" aria-live="polite" aria-atomic="true">
          <span>{selected.label}</span>
          <b key={active}>{indexTitles[active]}</b>
          <small>{selected.action} ↗</small>
        </span>
      )}
      {work && active === batchingStory ? (
        <span className="preview-wave" aria-hidden="true">
          {Array.from({ length: 38 }, (_, i) => (
            <i
              key={i}
              style={{
                height: (i > 30 ? 12 : Math.round(12 + ((i * 43) % 81) * (1 - i / 42))) + '%',
              }}
            />
          ))}
        </span>
      ) : (
        <span className="engineering-art">
          <img key={active} alt="" src={art(active)} loading="lazy" width={600} height={480} />
        </span>
      )}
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
      {work && <h2 className="index-stories-title">Selected engineering work</h2>}
      {ids.map((id) => (
        <a
          className="experience-outcome"
          key={id}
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
          {!work && (
            <img
              className="experience-figure"
              src={art(id)}
              alt=""
              width={600}
              height={480}
              loading="lazy"
            />
          )}
          <span className="experience-story">
            <strong>{previews[id].label}</strong>
            <span>{previews[id].detail}</span>
          </span>
          {work && id === batchingStory && <span className="index-result">{indexTitles[id]}</span>}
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
          <div className="index-preview-stage">
            {poster}
            <div className="preview-steps">
              <button type="button" aria-label="Previous preview" onClick={() => step(-1)}>
                ←
              </button>
              <button type="button" aria-label="Next preview" onClick={() => step(1)}>
                →
              </button>
            </div>
          </div>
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
