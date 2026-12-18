import { DinnerTable } from '../showcase/DinnerTable';
import { useGardenVisit } from '../showcase/playable/useGardenVisit';
import { BloomPreview } from '../showcase/BloomPreview';
import { Duet } from '../showcase/Duet';

import { EarthquakeFeature } from '../showcase/EarthquakeFeature';
import { IodinePresentation } from '../showcase/IodinePresentation';
import '../project-gallery.css';
import '../showcase/project-scene-flow.css';
import '../showcase/receipt-worth.css';
import { PREVIEWS } from '../../data/projectPreviews';
import { FEATURED_PROJECTS, visibleProjects } from '../../data/workBrowsing';
import { workId } from '../../data/workItems';
import type { WorkDetail } from '../../types';
import { Section } from './shared';
import '../showcase/live-project-index.css';
import '../showcase/editorial-motion.css';
import './editorial-cut.css';

type Props = { onOpen: (item: WorkDetail, el: HTMLElement) => void };
const projects = visibleProjects('all');
const meanwhile = projects.find((item) => item.mark === 'meanwhile')!;
const collection = projects.filter((item) => !FEATURED_PROJECTS.includes(workId(item)));
const editorialOrder = ['bloomnote', 'mrrp', 'worth', 'wherever', 'owewell', 'iguess'];
const orderedCollection = editorialOrder
  .map((id) => collection.find((item) => workId(item) === id))
  .filter((item): item is WorkDetail => !!item)
  .concat(collection.filter((item) => !editorialOrder.includes(workId(item))));

export function WorkSection() {
  return (
    <Section id="sec-work" side="center" desktopVertical="top" mobileVertical="top">
      <div className="garage-work pointer-events-auto">
        <h2 className="sr-only">Featured work</h2>
        <div className="work-exhibit">
          <EarthquakeFeature item={meanwhile} preview={PREVIEWS.meanwhile} />
        </div>
      </div>
    </Section>
  );
}

const bloomnote = orderedCollection.find((item) => item.mark === 'bloomnote')!;
const iguess = orderedCollection.find((item) => item.mark === 'iguess')!;
const mrrp = orderedCollection.find((item) => item.mark === 'mrrp')!;
const wherever = orderedCollection.find((item) => item.mark === 'wherever')!;
const owewell = orderedCollection.find((item) => item.mark === 'owewell')!;
const worth = orderedCollection.find((item) => item.mark === 'worth')!;

function StudioLinks({ item, onOpen }: Props & { item: WorkDetail }) {
  const name = item.shortName ?? item.title;
  return (
    <div className="studio-project-links">
      <button
        type="button"
        aria-label={`Project notes for ${name}`}
        onClick={(event) => onOpen(item, event.currentTarget)}
      >
        Project notes <span aria-hidden="true">→</span>
      </button>
      {item.link && (
        <a
          href={item.link.url}
          aria-label={`Open app: ${name}`}
          aria-describedby="external-link-hint"
          target="_blank"
          rel="noopener"
        >
          {item === mrrp ? name : 'Open app'} <span aria-hidden="true">↗</span>
        </a>
      )}
    </div>
  );
}

export function MoreProjectsSection({ onOpen }: Props) {
  const garden = useGardenVisit();
  return (
    <Section id="sec-more-work" side="center" desktopVertical="top" mobileVertical="top">
      <div className="bloom-gallery pointer-events-auto">
        <header className="projects-opening">
          <h2>Projects</h2>
          <a href="/work/#projects-heading">
            Browse all projects <span aria-hidden="true">→</span>
          </a>
        </header>
        <IodinePresentation />
        <BloomPreview
          {...PREVIEWS.bloomnote}
          garden={garden}
          url={bloomnote.link?.url}
          onRead={(trigger) => onOpen(bloomnote, trigger)}
        />
        <div className="garage-work bloom-gallery-rest">
          <div className="project-scenes">
            <Duet
              flower={garden.flower}
              backToGarden={garden.backToGarden}
              drawTitle={iguess.shortName ?? iguess.title}
              drawLink={<StudioLinks item={iguess} onOpen={onOpen} />}
              roomLink={<StudioLinks item={mrrp} onOpen={onOpen} />}
            />
            <DinnerTable
              dinner={wherever.link!.url}
              bill={owewell.link!.url}
              worth={worth.link!.url}
              onReadDinner={(trigger) => onOpen(wherever, trigger)}
              onReadBill={(trigger) => onOpen(owewell, trigger)}
              onReadWorth={(trigger) => onOpen(worth, trigger)}
            />
          </div>
        </div>
      </div>
    </Section>
  );
}
