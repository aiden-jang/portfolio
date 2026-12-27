import { isPersonalId } from '../../src/ui/personalRoutes';
import { projectDestinations } from '../../src/data/projectDestinations';

const themes = {
  bloomnote: {
    color: '#ffbc93',
    action: 'Open a note',
    undo: 'Close note',
    icon: 'M2 5h20v14H2zM2 5l10 8L22 5',
  },
  iguess: {
    color: '#98dfcd',
    action: 'Finish drawing',
    undo: 'Draw again',
    icon: 'M4 16L17 3l4 4L8 20l-5 1zM14 6l4 4',
  },
  mrrp: {
    color: '#f5bd8e',
    action: 'Pet Bean',
    undo: 'Let Bean rest',
    icon: 'M12 20C9 17 2 13 2 8a5 5 0 0 1 10-1 5 5 0 0 1 10 1c0 5-7 9-10 12Z',
  },
  wherever: {
    color: '#ffaa81',
    action: 'Pick for me',
    undo: 'Pick again',
    icon: 'M3 2h18a1 1 0 0 1 1 1v18H2V3zM7 7v.7m5 4v.7m5 4v.7',
  },
  owewell: {
    color: '#81d3cc',
    action: 'Split the bill',
    undo: 'Show total',
    icon: 'M5 19 19 5M7 6v1m10 10v1',
  },
  worth: {
    color: '#eed584',
    action: 'Save favorite',
    undo: 'Undo favorite',
    icon: 'M6 3h12v18l-6-4-6 4z',
  },
  platform: {
    color: '#afc8ff',
    action: 'Simulate sign-in',
    undo: 'Sign out',
    icon: 'M6 11h12v10H6zM9 11V7a4 4 0 0 1 8 0',
  },
};
export type CoverId = keyof typeof themes;
export const covers = projectDestinations
  .filter((project) => !project.featured)
  .map((project) => {
    const { id } = project;
    if (!isPersonalId(id)) throw new Error('Missing Work cover for ' + id);
    return { ...project, id, theme: themes[id] };
  });
export type Cover = (typeof covers)[number];

export function coverIndex(anchor: string) {
  const id = anchor
    .replace(/^#(?:row-|project-|projects\/)/, '')
    .replace(/^(?:demo|cover|notes)-/, '');
  return covers.findIndex((project) => project.id === id);
}
