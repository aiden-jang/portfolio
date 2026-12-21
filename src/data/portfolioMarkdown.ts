import { contactEmail, resumeHref, SOCIAL_LINKS } from './contact';
import { engineeringCases } from './engineeringCases';
import { ROLES } from './experience';
import { projects as personalStories } from '../ui/personal/projects';
import { isPersonalId } from '../ui/personalRoutes';
import { projectDestinations } from './projectDestinations';
import { evidenceHref, type EngineeringId } from '../ui/creative/storyRoutes';

const host = 'https://www.aidenjang.com';

const engineering = (Object.keys(engineeringCases) as EngineeringId[]).map((id) => {
  const { label, intro } = engineeringCases[id];
  return ['### ' + label, intro, host + evidenceHref(id, undefined, '/')].join('\n');
});

const projects = projectDestinations.map(({ id, title, description, reader, external }) => {
  const contribution = id === 'iodine';
  return [
    '### ' + title + (contribution ? ' (open-source contribution)' : ''),
    isPersonalId(id) ? personalStories[id].intro : description,
    host + reader,
    ...(contribution ? [external] : []),
  ].join('\n');
});

export const portfolioMarkdown = [
  '# Aiden Jang',
  'Full-stack engineer · New York, NY',
  '',
  '- Portfolio: ' + host + '/',
  '- Résumé: ' + host + resumeHref,
  '- Email: ' + contactEmail,
  ...SOCIAL_LINKS.map(({ label, url }) => '- ' + label + ': ' + url),
  '',
  '## Experience',
  ...ROLES.flatMap(({ company, roles }) =>
    roles.map(({ title, period }) => '- ' + company + ' — ' + title + ', ' + period),
  ),
  '',
  '## Engineering work',
  '',
  engineering.join('\n\n'),
  '',
  '## Projects and open source',
  '',
  projects.join('\n\n'),
].join('\n');
