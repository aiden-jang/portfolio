import { evidenceHref, signalSections } from '../ui/creative/storyRoutes';
import { isPersonalId, personalHref, playableHref } from '../ui/personalRoutes';
import { WORK_INDEX_PROJECTS } from './workIndexProjects';
import { WORK_ITEMS, workId } from './workItems';

function destinationsFor(id: string) {
  if (isPersonalId(id))
    return { featured: false, reader: personalHref(id), demo: playableHref(id) };
  if (id === 'meanwhile' || id === 'iodine') {
    return {
      featured: true,
      reader: evidenceHref(id, undefined, '/'),
      demo: '/' + signalSections[id],
    };
  }
  throw new Error('Missing project page for ' + id);
}

export const projectDestinations = WORK_INDEX_PROJECTS.map((project) => {
  const { id } = project;
  const item = WORK_ITEMS.find((entry) => workId(entry) === id);
  if (!item?.link) throw new Error(`Missing project link for ${id}`);
  return {
    ...project,
    ...destinationsFor(id),
    external: item.link.url,
    externalLabel: item.contribution ? 'View commits' : id === 'platform' ? 'Open hub' : 'Open app',
  };
});

export type ProjectDestination = (typeof projectDestinations)[number];
