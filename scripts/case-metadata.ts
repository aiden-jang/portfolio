import { requestBatch } from '../src/data/requestBatch';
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
  'ad-slot-details-120-1-api-call': requestBatch.title,
  meanwhile: 'One earthquake. Two depths.',
  iodine: 'What happens after Undo?',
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
    shareTitle: 'Ad Slot Details · 120 requests became one · Aiden Jang',
    description: requestBatch.summary,
    image: '/projects/batch-requests.png',
    alt: '120 individual requests become one batched request.',
  },
  meanwhile: {
    description: 'How meanwhile. matches two agencies’ earthquake reports and keeps both readings.',
    alt: 'One quake. Two depths. A globe marks the Kamchatka event studied by USGS and EMSC.',
  },
  iodine: {
    description:
      'Open-source contributions to Iodine include Undo for AI edits, scoped terminal approvals and clickable file paths.',
    alt: 'Undo an agent edit. Iodine’s recovery example shows name.trim() and Undo edit.',
  },
  'sponsorships-audience-extension-blackout-periods': {
    description:
      'A single sponsorship reaches up to 35 newsletters with individual targeting checks, a shared budget and scheduled ads.',
    alt: 'A sponsorship calendar shows scheduled placements around a blackout day.',
  },
  'sales-pricing': {
    description:
      'Sponsorship Sales Pricing supports flat fees, cost per drop and CPM while keeping commercial terms separate from ad delivery.',
    alt: 'Sponsorship Sales Pricing flowing from commercial terms to the Reporting export.',
  },
  liveslides: {
    description:
      'LiveClicker turns images into animated newsletter ads. If an upload redirects, the client retries with a fresh URL.',
    alt: 'LiveSlides GIF generation and creative preview, with illustrated video frames.',
  },
  cerberus: {
    description:
      'Cerberus links XML export history to ad-serving tests so engineers can trace a missing ad and reuse earlier scans.',
    alt: 'A Cerberus illustration connects XML exports, entity history, and an ad-serving test.',
  },
  'google-ad-manager-native-integration': {
    description:
      'See how location targeting in Google Ad Manager changes what readers in New York and New Jersey see.',
    alt: 'A map pin on the New York side of the Hudson illustrates location targeting.',
  },
  'monolith-django-rest-react-rewrite': {
    description:
      'Sponsorship inventory moves to the campaign while line items keep their targeting and the ad export keeps working.',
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
      '13 publisher migrations, each with one transaction to move inventory, campaigns and permissions together.',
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
