import { DinnerTable } from '../showcase/DinnerTable';
import { useGardenVisit } from '../showcase/playable/useGardenVisit';
import { BloomPreview } from '../showcase/BloomPreview';
import { Duet } from '../showcase/Duet';

import { EarthquakeFeature } from '../showcase/EarthquakeFeature';
import { IodinePresentation } from '../showcase/IodinePresentation';
import '../project-gallery.css';
import { PREVIEWS } from '../../data/projectPreviews';
import { portfolioProjects } from '../../data/workBrowsing';
import type { WorkDetail } from '../../types';
import { Section } from './shared';
import '../showcase/live-project-index.css';
import '../showcase/editorial-motion.css';
import './editorial-cut.css';

type Props = { onOpen: (item: WorkDetail, el: HTMLElement) => void };
const meanwhile = portfolioProjects.find((item) => item.mark === 'meanwhile')!;

export function WorkSection() {
  return (
    <Section id="sec-work" side="center" vertical="top">
      <div className="garage-work pointer-events-auto">
        <h2 className="sr-only">Featured work</h2>
        <div className="work-exhibit">
          <EarthquakeFeature item={meanwhile} preview={PREVIEWS.meanwhile} />
        </div>
      </div>
    </Section>
  );
}

const bloomnote = portfolioProjects.find((item) => item.mark === 'bloomnote')!;
const iguess = portfolioProjects.find((item) => item.mark === 'iguess')!;
const mrrp = portfolioProjects.find((item) => item.mark === 'mrrp')!;
const wherever = portfolioProjects.find((item) => item.mark === 'wherever')!;
const owewell = portfolioProjects.find((item) => item.mark === 'owewell')!;
const worth = portfolioProjects.find((item) => item.mark === 'worth')!;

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
    <Section id="sec-more-work" side="center" vertical="top">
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
