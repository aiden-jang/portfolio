import { contactEmail, resumeHref } from '../data/contact';
import { projectDestinations, type ProjectDestination } from '../data/projectDestinations';
import { engineeringCases } from '../data/engineeringCases';
import { workId, WORK_ITEMS } from '../data/workItems';
import { evidenceHref, isStoryId } from './creative/storyRoutes';
import { SECTION_IDS, SECTION_LABELS } from '../config';
import { copyText } from '../browserSharing';
import type { Command, CommandOptions } from './commands';
import { jumpToWork, openProjectNotes, workJumps } from './workJumps';

function openExternal(url: string) {
  window.open(url, '_blank', 'noopener,noreferrer');
}

function projectCommand(project: ProjectDestination): Command {
  const { id, title, action, demo, reader, external, externalLabel } = project;
  const shortcut = workJumps.find((jump) => demo?.endsWith(jump.href));
  const destinations: Command[] = [];
  if (action && demo) {
    destinations.push({
      group: 'Projects',
      id: 'demo-' + id,
      label: action,
      hint: 'Demo →',
      keywords: [title, 'demo', shortcut?.label, shortcut?.keywords].join(' '),
      run: () => (demo.startsWith('/#') ? jumpToWork(demo.slice(1)) : location.assign(demo)),
    });
  }
  const contribution = id === 'iodine';
  destinations.push({
    group: 'Projects',
    id: 'external-' + id,
    label: contribution || id === 'platform' ? externalLabel : 'Open ' + title,
    hint: contribution ? 'GitHub ↗' : 'Live app ↗',
    keywords: title + ' ' + (contribution ? 'github contributions commits' : 'open live app'),
    run: () => openExternal(external),
  });
  return {
    group: 'Projects',
    id: 'project-' + id,
    label: title,
    hint: project.featured ? 'Case study →' : 'Notes →',
    keywords: [id, 'project', project.description, project.featured ? 'case study' : 'notes'].join(
      ' ',
    ),
    image: '/projects/' + project.image,
    destinations,
    run: () => (project.featured ? location.assign(reader) : openProjectNotes('/#work/' + id)),
  };
}

const projects = projectDestinations.map(projectCommand);
const stories = WORK_ITEMS.flatMap((item): Command[] => {
  const id = workId(item);
  if (!isStoryId(id) || id === 'iodine' || id === 'everythingisfine') return [];
  const story = engineeringCases[id];
  const stack = item.stack?.join(' · ');
  return [
    {
      id: 'case-' + id,
      storyId: id,
      group: 'Engineering work',
      label: id === 'publisher-account-migrations' ? 'Publisher migrations' : story.label,
      hint: 'Case study →',
      description: stack,
      keywords: [item.title, story.area, story.company, stack, id.replaceAll('-', ' ')].join(' '),
      run: () => location.assign(evidenceHref(id, undefined, '/')),
    },
  ];
});

export function portfolioCommands({ onSection, setNotice }: CommandOptions): Command[] {
  return [
    {
      group: 'Portfolio',
      id: 'work-index',
      label: 'Work index',
      hint: projectDestinations.length + ' projects →',
      keywords: 'projects portfolio browse',
      run: () => location.assign('/work/'),
    },
    {
      group: 'Portfolio',
      id: 'sec-experience',
      label: 'Experience',
      hint: stories.length + ' stories →',
      keywords: 'go to experience stories career navigate',
      run: () => onSection('sec-experience'),
    },
    {
      group: 'Portfolio',
      id: 'resume',
      label: 'Résumé',
      hint: 'PDF ↗',
      keywords: 'resume cv pdf',
      run: () => openExternal(resumeHref),
    },
    {
      group: 'Portfolio',
      id: 'email',
      label: 'Copy email',
      hint: contactEmail,
      keywords: 'copy email address ' + contactEmail,
      closeOnRun: false,
      run: async () => {
        const result = await copyText(contactEmail);
        setNotice(
          result === 'copied' ? 'Email address copied.' : 'Copy unavailable. ' + contactEmail,
        );
      },
    },
    ...projects,
    ...stories,
    ...SECTION_IDS.filter((id) => id !== 'sec-experience').map((id) => ({
      id,
      label: 'Go to ' + SECTION_LABELS[id],
      hint: 'section',
      keywords: SECTION_LABELS[id] + ' navigate',
      run: () => onSection(id),
    })),
    ...workJumps
      .filter(({ href }) => !projectDestinations.some((p) => p.demo === '/' + href))
      .map(({ label, href, keywords }) => ({
        id: 'sec-work-' + href.slice(1),
        label,
        hint: 'project',
        keywords,
        run: () => jumpToWork(href),
      })),
  ];
}
