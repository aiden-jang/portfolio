// The bare project hashes open a reader. These destinations show the homepage chapters.
export const signalSections = {
  meanwhile: '?start=work',
  iodine: '?start=iodine',
  experience: '#experience',
  contact: '#contact',
} as const;

export const caseSlugs = {
  meanwhile: 'meanwhile',
  iodine: 'iodine',
  'ad-slot-details-120-1-api-call': 'request-batching',
  'monolith-django-rest-react-rewrite': 'publisher-platform',
  'sponsorships-audience-extension-blackout-periods': 'sponsorships',
  'sales-pricing': 'sales-pricing',
  liveslides: 'liveslides',
  cerberus: 'cerberus',
  'publisher-account-migrations': 'publisher-migrations',
  'agentic-ai-playwright-framework': 'playwright',
  'creative-mapping-v2': 'creative-mapping',
  'google-ad-manager-native-integration': 'native-ads',
} as const;

export type StoryId = keyof typeof caseSlugs;
export type FeaturedStory = 'meanwhile' | 'iodine' | 'ad-slot-details-120-1-api-call';
export type EngineeringId = Exclude<StoryId, 'meanwhile' | 'iodine'>;
export const storyIds = Object.keys(caseSlugs) as StoryId[];

export function isStoryId(id: string): id is StoryId {
  return Object.prototype.hasOwnProperty.call(caseSlugs, id);
}

export function legacyCase(hash: string) {
  const id = /^#work\/([\w-]+)$/.exec(hash)?.[1];
  return id && isStoryId(id) && id !== 'meanwhile' && id !== 'iodine' ? id : undefined;
}

export function storyHref(
  id: StoryId,
  state?: { edit?: 'restored' | 'edited'; agency?: 'USGS' | 'EMSC' },
  pathname = window.location.pathname,
) {
  const query = new URLSearchParams({ story: id });
  if (state?.edit) query.set('edit', state.edit);
  if (state?.agency) query.set('agency', state.agency);
  return portfolioPath(pathname) + '?' + query.toString();
}

function caseRoute(path: string) {
  const match = /\/cases\/([\w-]+)(?:\/index\.html|\/)?$/.exec(path);
  if (!match) return;
  const id = storyIds.find((id) => caseSlugs[id] === match[1]);
  if (id) return { id, index: match.index };
}

export function storyAtLocation({ pathname, search }: Pick<Location, 'pathname' | 'search'>) {
  const query = new URLSearchParams(search).get('story');
  return caseRoute(pathname)?.id ?? (query && isStoryId(query) ? query : undefined);
}

export function portfolioPath(path: string) {
  if (path === '/classic/' || path === '/classic/index.html') return '/';
  const match = caseRoute(path);
  return match ? path.slice(0, match.index + 1) : path;
}

export function evidenceHref(
  id: StoryId,
  state?: Parameters<typeof storyHref>[1],
  pathname = location.pathname,
) {
  const query = new URLSearchParams();
  if (state?.edit) query.set('edit', state.edit);
  if (state?.agency) query.set('agency', state.agency);
  const search = query.size ? '?' + query.toString() : '';
  return portfolioPath(pathname) + 'cases/' + caseSlugs[id] + '/' + search;
}
