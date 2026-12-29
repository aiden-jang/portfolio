import type { EngineeringId } from '../ui/creative/storyRoutes';

export type Scene = {
  key: string;
  title: string;
  focus: string;
  intro: string;
};

export const caseScenes: Record<EngineeringId, Scene> = {
  'ad-slot-details-120-1-api-call': {
    key: 'requests',
    title: 'Ad Slot Details',
    focus: 'API performance',
    intro:
      'Opening one large ad slot used to trigger about 120 API calls. A single request now returns every line item.',
  },
  'sales-pricing': {
    key: 'pricing',
    title: 'Sales pricing',
    focus: 'Sponsorships',
    intro:
      'Price the same four newsletter sends three ways. The schedule and audience stay the same.',
  },
  liveslides: {
    key: 'upload',
    title: 'LiveClicker',
    focus: 'Upload recovery',
    intro:
      'LiveSlides turns images into animated newsletter ads. A failed upload leaves the current ad running.',
  },
  cerberus: {
    key: 'history',
    title: 'Cerberus',
    focus: 'Export history',
    intro:
      'An ad disappears between two identical exports. Step through the snapshots to find the missing half hour.',
  },
  'agentic-ai-playwright-framework': {
    key: 'automation',
    title: 'Playwright',
    focus: 'Test automation',
    intro:
      'A button changed names. Repair the test without losing the check that the settings were saved.',
  },
  'google-ad-manager-native-integration': {
    key: 'targeting',
    title: 'Native ads',
    focus: 'Google Ad Manager',
    intro: 'Move the reader across the Hudson to see how a location rule changes the newsletter.',
  },
  'monolith-django-rest-react-rewrite': {
    key: 'platform',
    title: 'Publisher platform',
    focus: 'Campaign inventory',
    intro:
      'Set inventory once for a campaign. Individual line items can inherit it or keep their own selections.',
  },
  'sponsorships-audience-extension-blackout-periods': {
    key: 'booking',
    title: 'Sponsorships',
    focus: 'Ad scheduling',
    intro:
      'One booking can reach up to 35 newsletters. Schedule each issue or block a day across the campaign.',
  },
  'publisher-account-migrations': {
    key: 'transfer',
    title: 'Publisher migrations',
    focus: 'Data integrity',
    intro:
      '13 publisher migrations. Each account moved in a single transaction that rolled back if any step failed.',
  },
  'creative-mapping-v2': {
    key: 'placement',
    title: 'Creative mapping',
    focus: 'Ad delivery',
    intro: 'One rule places the same ad at the top of a newsletter or inside a story.',
  },
};
