import { isStoryId } from './creative/storyRoutes';

export type Collection = 'projects' | 'engineering' | 'about';

export function collectionLink(row?: string, fallback: Collection = 'projects') {
  if (!row || !/^[\w-]+$/.test(row)) return '/#' + fallback;
  if (row === 'migration-proof') row = 'monolith-django-rest-react-rewrite';
  const engineering =
    row === 'request-batching' || (isStoryId(row) && row !== 'meanwhile' && row !== 'iodine');
  return '/#' + (engineering ? 'engineering' : 'projects') + '/' + row;
}

export function oldWorkLink(hash: string) {
  if (hash === '#agent') return;
  if (
    hash === '#experience' ||
    hash === '#about' ||
    hash === '#contact' ||
    hash === '#garage' ||
    hash === '#engineering'
  )
    return '/' + hash;
  if (hash === '#human') return '/';
  const row = /^#(?:project-|row-)([\w-]+)$/.exec(hash)?.[1];
  return collectionLink(row);
}
