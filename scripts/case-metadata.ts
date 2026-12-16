import { engineeringTitles } from '../src/data/engineeringTitles';
import { personalSlugs, type PersonalId } from '../src/ui/personalRoutes';
import { caseSlugs, type StoryId } from '../src/ui/creative/storyRoutes';

const origin = 'https://www.aidenjang.com';

type Preview = {
  description: string;
  alt: string;
  shareTitle?: string;
  image?: string;
};

export const pageSlugs = { ...caseSlugs, ...personalSlugs };
export type CaseId = StoryId | PersonalId;

const titles: Record<CaseId, string> = {
  bloomnote: 'bloomnote',
  iguess: 'iguess',
  mrrp: 'mrrp',
  wherever: 'wherever',
  owewell: 'owewell',
  worth: 'worth',
  platform: 'Shared sign-in',
  ...engineeringTitles,
  'ad-slot-details-120-1-api-call': 'Ad Slot Details loaded in 6 seconds instead of 21.',
  everythingisfine: 'One quake. Two depths.',
  iodine: 'An edit you can take back.',
};

const previews: Record<CaseId, Preview> = {
  bloomnote: {
    description:
      'Pick a note for Sarah and see how bloomnote turns a few words into a garden of illustrated flowers.',
    alt: 'Write a note. Grow a garden. Three pink, orange and violet flowers at dusk.',
  },
  iguess: {
    description:
      'Guess the sketch in a sample round of iguess, a real-time drawing game where the AI plays alongside you.',
    alt: 'Think you can draw? A hand-drawn cat with a heart and a coral cursor.',
  },
  mrrp: {
    description:
      'Check in with Bean, a pixel cat that two people care for together in one shared room.',
    alt: 'One cat. Two people. Bean sits under a window in a pixel art living room.',
  },
  wherever: {
    description:
      'Break a tie between tacos and pizza and see how a group chooses dinner in wherever.',
    alt: 'Where are we eating? A slice of pepperoni pizza is pulled from the pie.',
  },
  owewell: {
    description:
      'Split a sample bill in owewell and see how a group expense becomes a balance in whole cents.',
    alt: 'Dinner for two. Split it evenly. A receipt divides a $48 dinner into two $24 shares.',
  },
  worth: {
    description:
      'Decide whether to order a dish again and see how worth builds a personal collection of recommendations.',
    alt: 'A meal to remember. A smiling dumpling and a red heart on a cream plate.',
  },
  platform: {
    description:
      'Switch between four apps as Alex and see how a single sign-in service checks their shared session.',
    alt: 'One account. Four apps. The shared app launcher with four colorful icons.',
  },
  'ad-slot-details-120-1-api-call': {
    shareTitle: 'Ad Slot Details loads in 6s · Aiden Jang',
    description:
      'How batching linked line-item requests cut page load from 21 seconds to 6 in a recorded comparison.',
    image: '/projects/batch-share-21-to-6.png',
    alt: 'A request batching illustration with a recorded page-load improvement from 21 seconds to 6.',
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
      'How I led multi-newsletter targeting, campaign budgets, creative scheduling, and sales pricing for Direct Sold Sponsorships.',
    alt: 'A sponsorship calendar shows scheduled placements around a blackout day.',
  },
  'sales-pricing': {
    description:
      'How I led Sponsorship Sales Pricing, scoped the API and UI work, and provided the export fields Reporting needed.',
    alt: 'Sponsorship Sales Pricing flowing from commercial terms to the Reporting export.',
  },
  liveslides: {
    description:
      'How I integrated LiveClicker into newsletter ads and made redirected image uploads recover safely.',
    alt: 'LiveSlides GIF generation and creative preview, with illustrated video frames.',
  },
  cerberus: {
    description:
      'How I built Cerberus to trace XML export changes, reuse investigation snapshots, and debug ad serving.',
    alt: 'A Cerberus illustration connects XML exports, entity history, and an ad-serving test.',
  },
  'google-ad-manager-native-integration': {
    description:
      'See how location targeting in Google Ad Manager changes what readers in New York and New Jersey see.',
    alt: 'A map pin on the New York side of the Hudson illustrates location targeting.',
  },
  'monolith-django-rest-react-rewrite': {
    description:
      'How I moved sponsorship inventory across React, Django REST, and PostgreSQL while keeping live campaign targeting and the ad export intact.',
    image: '/projects/sponsorship-inventory-share.jpg',
    alt: 'Sponsorship inventory migration across the campaign editor, API, and database.',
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

export function caseMetadata(id: CaseId) {
  const slug = pageSlugs[id];
  const preview = previews[id];
  const title = titles[id] + ' | Aiden Jang';
  const shareTitle =
    preview.shareTitle ??
    (id in engineeringTitles || id in personalSlugs ? titles[id] + ' · Aiden Jang' : title);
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
