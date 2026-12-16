import { WORK_ITEMS, workId } from './workItems';
import type { WorkDetail } from '../types';
import { WORK_INDEX_PROJECTS } from './workIndexProjects';

export type ProjectFilter = 'all' | 'realtime' | 'ai' | 'social' | 'systems';
export const FEATURED_PROJECTS = ['everythingisfine', 'iodine'];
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

export function visibleProjects(filter: ProjectFilter): WorkDetail[] {
  return WORK_ITEMS.filter(
    (item) => isPortfolioProject(item) && (filter === 'all' || item.categories?.includes(filter)),
  ).sort((a, b) => PROJECT_ORDER.indexOf(workId(a)) - PROJECT_ORDER.indexOf(workId(b)));
}

export function caseStudyLane(item: WorkDetail, filter: ProjectFilter): WorkDetail[] {
  if (!isPortfolioProject(item)) {
    const { lead, supporting, additional } = experience;
    return lead ? [lead, ...supporting, ...additional] : [...supporting, ...additional];
  }
  const filtered = visibleProjects(filter);
  return filtered.includes(item) ? filtered : visibleProjects('all');
}

export function workNavigationTitle(item: WorkDetail): string {
  const id = workId(item);
  const project = WORK_INDEX_PROJECTS.find((entry) => entry.id === id);
  return (
    project?.title ?? item.navigationTitle ?? item.shortName ?? item.displayTitle ?? item.title
  );
}
