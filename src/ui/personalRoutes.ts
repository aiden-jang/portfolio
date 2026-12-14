export const personalSlugs = {
  bloomnote: 'bloomnote',
  iguess: 'iguess',
  mrrp: 'mrrp',
  wherever: 'wherever',
  owewell: 'owewell',
  worth: 'worth',
  platform: 'shared-sign-in',
} as const;

export type PersonalId = keyof typeof personalSlugs;
export const personalIds = Object.keys(personalSlugs) as PersonalId[];

export function isPersonalId(id: string): id is PersonalId {
  return Object.hasOwn(personalSlugs, id);
}

export function personalHref(id: PersonalId) {
  return '/cases/' + personalSlugs[id] + '/';
}

export function personalAtPath(pathname: string) {
  const slug = /^\/cases\/([\w-]+)(?:\/index\.html|\/)?$/.exec(pathname)?.[1];
  return personalIds.find((id) => personalSlugs[id] === slug);
}

export function playableHref(id: PersonalId) {
  if (id === 'platform') return undefined;
  const exhibit = ['bloomnote', 'iguess', 'mrrp'].includes(id) ? 'studio' : 'dinner';
  return '/work/' + exhibit + '/#project-' + id;
}
