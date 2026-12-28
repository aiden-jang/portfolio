import { requestBatch } from './requestBatch';
import { batchingStory } from './workBrowsing';
import type { EngineeringId } from '../ui/creative/storyRoutes';
type Preview = {
  label: string;
  detail: string;
  title: string;
  summary: string;
  action: string;
};

export const previews = {
  [batchingStory]: {
    label: 'Ad Slot Details',
    detail: '120 requests became one',
    title: requestBatch.title,
    summary: requestBatch.summary,
    action: 'See the batch',
  },
  'monolith-django-rest-react-rewrite': {
    label: 'Publisher platform',
    detail: '45,000+ active newsletters',
    title: 'Migrating sponsorship inventory',
    summary: 'Shared inventory lives on the campaign. Line items keep their own targeting rules.',
    action: 'Trace an inventory edit',
  },
  'sponsorships-audience-extension-blackout-periods': {
    label: 'Sponsorships',
    detail: 'Up to 35 newsletters',
    title: 'One campaign, up to 35 newsletters',
    summary:
      'A share-of-voice check limits how much ad space a sponsor can book in each newsletter.',
    action: 'See the safeguards',
  },
  'sales-pricing': {
    label: 'Sales Pricing',
    detail: 'Separating price from delivery',
    title: 'Designing pricing for sponsorships',
    summary: 'Compare a flat fee, a price per newsletter drop and CPM on the same schedule.',
    action: 'Compare prices',
  },
  liveslides: {
    label: 'LiveClicker',
    detail: 'Recovering a redirected upload',
    title: 'Integrating LiveClicker',
    summary:
      'A fresh upload URL lets a redirected image reach the GIF preview before the deadline.',
    action: 'Replay the redirect',
  },
  cerberus: {
    label: 'Cerberus',
    detail: 'Tracing a missing ad',
    title: 'Tracing XML changes and ad serving',
    summary: 'Compare the campaign settings in an XML export with the ad server’s decision.',
    action: 'Trace the change',
  },
  'publisher-account-migrations': {
    label: 'Publisher migrations',
    detail: '13 account migrations',
    title: 'Moving accounts safely',
    summary: 'If a transfer fails, inventory, campaigns and permissions all roll back together.',
    action: 'Run a migration',
  },
  'agentic-ai-playwright-framework': {
    label: 'Playwright',
    detail: 'Automated test repair',
    title: 'Tests that adapt',
    summary: 'Change a button label and see which parts of a Playwright test an agent can repair.',
    action: 'Repair a test',
  },
  'creative-mapping-v2': {
    label: 'Creative Mapping',
    detail: 'Newsletter ad placements',
    title: 'Choosing where ads go',
    summary: 'A placement rule determines where an ad appears in a newsletter.',
    action: 'Move an ad',
  },
  'google-ad-manager-native-integration': {
    label: 'Native ads',
    detail: 'Google Ad Manager targeting',
    title: 'A rule across the river',
    summary: 'See how Google Ad Manager changes what readers see on either side of the Hudson.',
    action: 'Switch locations',
  },
} satisfies Record<EngineeringId, Preview>;
