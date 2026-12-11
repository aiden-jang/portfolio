import { caseStudyLane, isPortfolioProject, workNavigationTitle } from '../data/workBrowsing';
import { workId } from '../data/workItems';
import type { WorkDetail } from '../types';
import { ControlIcon } from './ControlIcon';
import { plainClick } from './workIndexNavigation';

type Props = {
  onPrevious: () => void;
  onNext: () => void;
  item: WorkDetail;
};

function NeighborLink({
  item,
  previous = false,
  onSelect,
}: {
  item: WorkDetail;
  previous?: boolean;
  onSelect: () => void;
}) {
  const name = workNavigationTitle(item);
  const label = `${previous ? 'Previous' : 'Next'} ${isPortfolioProject(item) ? 'project' : 'case study'}: ${name}`;
  return (
    <a
      className={previous ? 'work-modal-prev' : 'work-modal-next'}
      href={'/#work/' + workId(item)}
      aria-label={label}
      title={label}
      onClick={(event) => {
        if (!plainClick(event)) return;
        event.preventDefault();
        onSelect();
      }}
    >
      <span>{name}</span>
      <ControlIcon name="arrow" />
    </a>
  );
}

export function WorkModalNav({ onPrevious, onNext, item }: Props) {
  const lane = caseStudyLane(item, 'all');
  const index = lane.indexOf(item);
  const previous = lane[(index - 1 + lane.length) % lane.length];
  const next = lane[(index + 1) % lane.length];
  const project = isPortfolioProject(item);
  return (
    <nav
      className="work-modal-nav"
      aria-label={project ? 'Browse project notes' : 'Browse case studies'}
    >
      <NeighborLink item={previous} previous onSelect={onPrevious} />
      <span className="work-modal-position">
        <span aria-hidden="true">
          {index + 1} / {lane.length}
        </span>
        <span className="sr-only">
          {project ? 'Project' : 'Case study'} {index + 1} of {lane.length}
        </span>
      </span>
      <NeighborLink item={next} onSelect={onNext} />
    </nav>
  );
}
