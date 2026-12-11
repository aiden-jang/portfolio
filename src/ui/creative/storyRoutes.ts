export const storyIds = ['everythingisfine', 'iodine', 'ad-slot-details-120-1-api-call'] as const;
export type StoryId = (typeof storyIds)[number];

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

const caseSlugs = {
  everythingisfine: 'meanwhile',
  iodine: 'iodine',
  'ad-slot-details-120-1-api-call': 'request-batching',
} as const;
type FeaturedStory = keyof typeof caseSlugs;

function caseRoute(path: string) {
  return /\/cases\/(meanwhile|iodine|request-batching)(?:\/index\.html|\/)?$/.exec(path);
}

export function storyAtLocation({ pathname, search }: Pick<Location, 'pathname' | 'search'>) {
  const slug = caseRoute(pathname)?.[1];
  if (slug) return storyIds.find((id) => caseSlugs[id] === slug);
  const query = new URLSearchParams(search).get('story');
  return storyIds.find((id) => id === query);
}

export function portfolioPath(path: string) {
  const match = caseRoute(path);
  return match ? path.slice(0, match.index + 1) : path;
}

export function evidenceHref(
  id: StoryId,
  state: Parameters<typeof storyHref>[1],
  pathname = location.pathname,
) {
  if (!(id in caseSlugs)) return storyHref(id, state, pathname);
  const query = new URLSearchParams();
  if (state?.edit) query.set('edit', state.edit);
  if (state?.agency) query.set('agency', state.agency);
  const search = query.size ? '?' + query.toString() : '';
  return portfolioPath(pathname) + 'cases/' + caseSlugs[id as FeaturedStory] + '/' + search;
}
