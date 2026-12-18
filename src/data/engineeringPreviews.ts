import { requestBatch } from './requestBatch';
import { batchingStory } from './workBrowsing';
import type { EngineeringId } from '../ui/creative/storyRoutes';
type Preview = {
  label: string;
  detail: string;
  title: string;
  summary: string;
  action: string;
  accent: string;
};

export const previews = {
  [batchingStory]: {
    label: 'Ad Slot Details',
    detail: '120 requests became one',
    title: requestBatch.title,
    summary: requestBatch.summary,
    action: 'See the batch',
    accent: '#9fe6d4',
  },
  'monolith-django-rest-react-rewrite': {
    label: 'Publisher platform',
    detail: '45,000+ active newsletters',
    title: 'Migrating sponsorship inventory',
    summary:
      'I moved sponsorship inventory from line items to campaigns while keeping live targeting intact.',
    action: 'Trace an inventory edit',
    accent: '#a3e9d7',
  },
  'sponsorships-audience-extension-blackout-periods': {
    label: 'Sponsorships',
    detail: 'Up to 35 newsletters',
    title: 'Leading Direct Sold Sponsorships',
    summary:
      'I led the rollout of targeting, budgets and scheduling for campaigns spanning up to 35 newsletters.',
    action: 'Explore Sponsorships',
    accent: '#ffca91',
  },
  'sales-pricing': {
    label: 'Sales Pricing',
    detail: 'Pricing separate from delivery',
    title: 'Designing pricing for sponsorships',
    summary:
      'I designed how to price sponsorships independently of ad delivery and led the October 2026 rollout.',
    action: 'Compare prices',
    accent: '#ffd5aa',
  },
  liveslides: {
    label: 'LiveClicker',
    detail: 'Recovering a redirected upload',
    title: 'Integrating LiveClicker',
    summary:
      'I built the Django APIs for GIF previews and fixed uploads that stalled after a redirect.',
    action: 'Replay the redirect',
    accent: '#d0c4f1',
  },
  cerberus: {
    label: 'Cerberus',
    detail: 'Tracing a missing ad',
    title: 'Tracing XML changes and ad serving',
    summary:
      'I built Cerberus so engineers could compare exported campaign settings with the results of an ad delivery test.',
    action: 'Trace the change',
    accent: '#b8e4ef',
  },
  'publisher-account-migrations': {
    label: 'Publisher migrations',
    detail: '13 account migrations',
    title: 'Moving accounts safely',
    summary:
      'I migrated 13 accounts. If any step failed, inventory, campaigns and permissions rolled back together.',
    action: 'Run a migration',
    accent: '#acedd3',
  },
  'agentic-ai-playwright-framework': {
    label: 'Playwright',
    detail: 'Automated test repair',
    title: 'Tests that adapt',
    summary:
      'I built our first automated tests with Playwright agents. Try breaking a test by changing a button label.',
    action: 'Repair a test',
    accent: '#ffb982',
  },
  'creative-mapping-v2': {
    label: 'Creative Mapping',
    detail: 'Newsletter ad placements',
    title: 'Choosing where ads go',
    summary:
      'I built the editor, API and database schema that let publishers choose where each ad appears in a newsletter.',
    action: 'Move an ad',
    accent: '#ffcb88',
  },
  'google-ad-manager-native-integration': {
    label: 'Native ads',
    detail: 'Google Ad Manager targeting',
    title: 'A rule across the river',
    summary:
      'I connected Google Ad Manager to our XML delivery system. See how the same newsletter serves different ads across state lines.',
    action: 'Switch locations',
    accent: '#99e6df',
  },
} satisfies Record<EngineeringId, Preview>;
