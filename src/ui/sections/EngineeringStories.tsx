import { previews } from '../../data/engineeringPreviews';
import { useContext, useState, type CSSProperties, type ReactNode } from 'react';
import { batchingStory, experience } from '../../data/workBrowsing';
import { workId } from '../../data/workItems';
import { ControlIcon } from '../ControlIcon';
import { OpenEvidence } from '../creative/evidenceNavigation';
import { caseSlugs, evidenceHref, type EngineeringId } from '../creative/storyRoutes';
import { followWorkRow } from '../workIndexNavigation';
import './engineering-stories.css';
import './experience-index.css';

const indexTitles: Record<EngineeringId, string> = {
  [batchingStory]: '120 → 1',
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
  const [expanded, expand] = useState<EngineeringId>();
  const selected = previews[active];

  function step(delta: number) {
    select((current) => ids[(ids.indexOf(current) + delta + ids.length) % ids.length]);
  }

  if (!work)
    return (
      <div className="experience-followup">
        <header className="engineering-heading">
          <h3>Engineering work</h3>
          <small>{ids.length} stories</small>
        </header>
        <div className="case-columns">
          <article className="case-proof">
            <a
              className="engineering-preview"
              href={evidenceHref(active, undefined, '/')}
              onClick={(event) => openEvidence?.(event, active)}
            >
              <img key={active} src={art(active)} alt="" loading="lazy" width={600} height={480} />
              <h4>{selected.title}</h4>
              <p>{selected.summary}</p>
              <span className="story-action">
                {selected.action} <ControlIcon name="arrow" />
              </span>
            </a>
          </article>
          <div className="engineering-stories">
            {ids.map((id) => {
              const item = previews[id];
              const href = evidenceHref(id, undefined, '/');
              const open = expanded === id;
              const panel = 'story-' + caseSlugs[id];
              return (
                <div className="story-entry" key={id}>
                  <a
                    className="experience-outcome"
                    data-work-row={id}
                    href={href}
                    data-selected={id === active || undefined}
                    onFocus={() => select(id)}
                    onPointerEnter={(event) => {
                      if (event.pointerType === 'mouse') select(id);
                    }}
                    onClick={(event) => openEvidence?.(event, id)}
                  >
                    <span className="experience-story">
                      <strong>{item.detail}</strong>
                      <span>{item.label}</span>
                    </span>
                    <ControlIcon name="arrow" className="experience-arrow" />
                  </a>
                  <button
                    type="button"
                    aria-expanded={open}
                    aria-controls={panel}
                    aria-label={'Details for ' + item.label}
                    onClick={() => {
                      select(id);
                      expand(open ? undefined : id);
                    }}
                  >
                    {open ? '−' : '+'}
                  </button>
                  <div id={panel} hidden={!open}>
                    <p>{item.summary}</p>
                    <a
                      className="story-action"
                      href={href}
                      onClick={(event) => openEvidence?.(event, id)}
                    >
                      {item.action} <ControlIcon name="arrow" />
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  const indexLink = (story: EngineeringId) =>
    story === batchingStory ? '/work/request-batching/' : evidenceHref(story, undefined, '/');
  const poster = (
    <a
      className="engineering-preview"
      href={indexLink(active)}
      data-preview={active}
      data-work-preview={active === batchingStory ? 'request-batching' : active}
      aria-label={selected.action + ' — ' + selected.label}
      style={appearance(active)}
      onClick={followWorkRow}
    >
      <span className="preview-copy" aria-live="polite" aria-atomic="true">
        <span>{selected.label}</span>
        <b key={active}>{indexTitles[active]}</b>
        <small>{selected.action} ↗</small>
      </span>
      {active === batchingStory ? (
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
    </a>
  );
  const rows = (
    <div className="engineering-stories">
      <h2 className="index-stories-title">Selected engineering work</h2>
      {ids.map((id) => (
        <a
          className="experience-outcome"
          key={id}
          data-work-row={id === batchingStory ? 'request-batching' : id}
          data-selected={id === active || undefined}
          href={indexLink(id)}
          style={appearance(id)}
          onFocus={() => select(id)}
          onPointerEnter={(event) => {
            if (event.pointerType !== 'touch') select(id);
          }}
          onClick={followWorkRow}
        >
          <span className="experience-story">
            <strong>{previews[id].label}</strong>
            <span>{previews[id].detail}</span>
          </span>
          {id === batchingStory && <span className="index-result">{indexTitles[id]}</span>}
          <ControlIcon name="arrow" className="experience-arrow" />
        </a>
      ))}
    </div>
  );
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
}
