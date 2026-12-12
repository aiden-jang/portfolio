import { evidenceHref } from '../ui/creative/storyRoutes';
import { WORK_INDEX_PROJECTS } from './workIndexProjects';
import { WORK_ITEMS, workId } from './workItems';

const dinnerProjects = new Set(['wherever', 'owewell', 'worth']);

export const projectDestinations = WORK_INDEX_PROJECTS.map((project) => {
  const { id, action } = project;
  const item = WORK_ITEMS.find((entry) => workId(entry) === id);
  if (!item?.link) throw new Error(`Missing project link for ${id}`);
  const featured = id === 'everythingisfine' || id === 'iodine';
  const demoPage = dinnerProjects.has(id) ? '/work/dinner/' : '/';
  return {
    ...project,
    featured,
    reader: featured ? evidenceHref(id, undefined, '/') : `/#work/${id}`,
    demo: action ? `${demoPage}#project-${id}` : undefined,
    external: item.link.url,
    externalLabel: item.contribution ? 'View commits' : id === 'platform' ? 'Open hub' : 'Open app',
  };
});

export type ProjectDestination = (typeof projectDestinations)[number];
