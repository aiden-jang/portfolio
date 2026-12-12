import { engineeringTitles } from '../src/data/engineeringTitles';
import { caseSlugs, type StoryId } from '../src/ui/creative/storyRoutes';

const origin = 'https://www.aidenjang.com';

type Preview = {
  description: string;
  alt: string;
  shareTitle?: string;
  image?: string;
};

const titles: Record<StoryId, string> = {
  ...engineeringTitles,
  'ad-slot-details-120-1-api-call': 'Ad Slot Details went from about a minute to two seconds.',
  everythingisfine: 'One quake. Two depths.',
  iodine: 'An edit you can take back.',
};

const previews: Record<StoryId, Preview> = {
  'ad-slot-details-120-1-api-call': {
    shareTitle: 'Ad Slot Details loads in 2s · Aiden Jang',
    description:
      'How batching 120 API requests into one cut page load time from about 60 seconds to 2.',
    image: '/projects/batch-share-49e00aef.png',
    alt: '120 requests merge into one. Page load time fell from about 60 seconds to 2.',
  },
  everythingisfine: {
    description: 'How meanwhile. matches two agencies’ earthquake reports and keeps both readings.',
    alt: 'One quake. Two depths. A globe marks the Kamchatka event studied by USGS and EMSC.',
  },
  iodine: {
    description:
      'Scoped terminal approvals, agent edit recovery and clickable file paths in Iodine.',
    alt: 'Undo an agent edit. Iodine’s recovery example shows name.trim() and Undo edit.',
  },
  'sponsorships-audience-extension-blackout-periods': {
    description:
      'Schedule one sponsor across multiple newsletters and see how blackout periods affect delivery.',
    alt: 'A sponsorship calendar shows scheduled placements around a blackout day.',
  },
  'google-ad-manager-native-integration': {
    description:
      'See how location targeting in Google Ad Manager changes what readers in New York and New Jersey see.',
    alt: 'A map pin on the New York side of the Hudson illustrates location targeting.',
  },
  'monolith-django-rest-react-rewrite': {
    description:
      'Two engineers rebuilt publisher onboarding in six months. Trace a signup through React, Django REST and PostgreSQL.',
    alt: 'A signup form, an API and a database form the three layers that replaced the PHP monolith.',
  },
  'creative-mapping-v2': {
    description:
      'Move an ad from a banner into a newsletter story and follow the placement rule from the editor to XML delivery.',
    alt: 'An illustrated sunset advertisement is selected inside a newsletter.',
  },
  'publisher-account-migrations': {
    description:
      'How I moved 13 publisher accounts using transactions that roll back inventory, campaigns and permissions together.',
    alt: 'An arrow shows a failed migration rolling back to the source account.',
  },
  'agentic-ai-playwright-framework': {
    description:
      'See how Playwright agents plan, write and repair automated tests when a publisher interface changes.',
    alt: 'A repaired Playwright test passes after a button label changes.',
  },
};

export function caseMetadata(id: StoryId) {
  const slug = caseSlugs[id];
  const preview = previews[id];
  const title = titles[id] + ' | Aiden Jang';
  const shareTitle =
    preview.shareTitle ?? (id in engineeringTitles ? titles[id] + ' · Aiden Jang' : title);
  const url = origin + '/cases/' + slug + '/';
  const image = origin + (preview.image ?? '/projects/' + slug + '-share.jpg');
  const attributes: Record<string, string> = {
    description: preview.description,
    'og:type': 'article',
    'og:title': shareTitle,
    'og:description': preview.description,
    'og:url': url,
    'og:image': image,
    'og:image:alt': preview.alt,
    'twitter:title': shareTitle,
    'twitter:description': preview.description,
    'twitter:image': image,
    'twitter:image:alt': preview.alt,
  };
  return { title, url, attributes };
}
