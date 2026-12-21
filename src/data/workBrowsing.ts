import { WORK_ITEMS, workId } from './workItems';
import type { WorkDetail } from '../types';
import { WORK_INDEX_PROJECTS } from './workIndexProjects';

const PROJECT_ORDER = WORK_INDEX_PROJECTS.map((project) => project.id);

export function isPortfolioProject(item: WorkDetail): boolean {
  return !!(item.mark || item.contribution);
}

export const batchingStory = 'ad-slot-details-120-1-api-call';
const supportingIds = [
  'sponsorships-audience-extension-blackout-periods',
  'sales-pricing',
  'liveslides',
  'cerberus',
  'monolith-django-rest-react-rewrite',
  'publisher-account-migrations',
];
const work = WORK_ITEMS.filter((item) => !isPortfolioProject(item));
export const experience = {
  lead: work.find((item) => workId(item) === batchingStory),
  supporting: supportingIds
    .map((id) => work.find((item) => workId(item) === id))
    .filter((item) => item !== undefined),
  additional: work.filter(
    (item) => workId(item) !== batchingStory && !supportingIds.includes(workId(item)),
  ),
};

export const portfolioProjects = WORK_ITEMS.filter(isPortfolioProject).sort(
  (a, b) => PROJECT_ORDER.indexOf(workId(a)) - PROJECT_ORDER.indexOf(workId(b)),
);

export function caseStudyLane(item: WorkDetail): readonly WorkDetail[] {
  if (isPortfolioProject(item)) return portfolioProjects;
  const { lead, supporting, additional } = experience;
  return lead ? [lead, ...supporting, ...additional] : [...supporting, ...additional];
}

export function workNavigationTitle(item: WorkDetail): string {
  const id = workId(item);
  const project = WORK_INDEX_PROJECTS.find((entry) => entry.id === id);
  return (
    project?.title ?? item.navigationTitle ?? item.shortName ?? item.displayTitle ?? item.title
  );
}
