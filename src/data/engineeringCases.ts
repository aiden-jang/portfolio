import { requestBatch } from './requestBatch';
import type { EngineeringId } from '../ui/creative/storyRoutes';

type EngineeringCase = {
  label: string;
  company: string;
  area: string;
  headline: [string, string];
  intro: string;
  notes: [string, string][];
  tint: string;
  base: string;
  glow: string;
  next: EngineeringId;
};

export const engineeringCases = {
  'ad-slot-details-120-1-api-call': {
    label: 'Ad Slot Details',
    company: 'Zeta Global',
    area: 'API performance',
    headline: ['One request for', 'the whole ad slot.'],
    intro:
      'A large ad slot could trigger about 120 API calls. One request now returns every linked line item.',
    notes: [
      [
        'The change',
        'A Django REST endpoint joins the line items on the server. The browser used to fetch each record separately.',
      ],
      ['The result', requestBatch.result],
    ],
    tint: '#9fe6d4',
    base: '#101113',
    glow: '#321d133e',
    next: 'monolith-django-rest-react-rewrite',
  },
  'monolith-django-rest-react-rewrite': {
    label: 'Publisher platform',
    company: 'Zeta Global',
    area: 'Live data migration',
    headline: ['Shared inventory,', 'local overrides.'],
    intro:
      'The migration kept campaigns live on a platform with 45,000+ active newsletters and over 20 billion monthly impressions.',
    notes: [
      [
        'Engineering role',
        'Frontend lead for the React campaign wizard, with responsibility for the campaign API integration, Django serializers and PostgreSQL backfill.',
      ],
      [
        'Keeping existing campaigns intact',
        'The Django API copies shared inventory to line items that inherit it. Overrides and Targeted Sends stay on each line item, so the ad export can keep reading the same records.',
      ],
      [
        'Testing dry run and rollback',
        'Tests confirmed that a dry run left the database unchanged and that a rollback preserved inventory edits made after the backfill.',
      ],
      [
        'Platform context',
        'Two engineers migrated the live backend from PHP to Django REST and PostgreSQL in six months. Shared campaign inventory came later, as sponsorships grew to cover multiple line items.',
      ],
    ],
    tint: '#a3e9d7',
    base: '#0b1319',
    glow: '#12626a2e',
    next: 'sponsorships-audience-extension-blackout-periods',
  },
  'sponsorships-audience-extension-blackout-periods': {
    label: 'Sponsorships',
    company: 'Zeta Global',
    area: 'Direct sold advertising',
    headline: ['One booking.', '35 newsletters.'],
    intro:
      'Publishers can split a budget across line items, schedule ads and set a price for the whole campaign.',
    notes: [
      [
        'The Washington Post inventory change',
        'The Washington Post needed finer control over inventory and targeted sends for sponsorships expected to reach millions of impressions a week. A prototype traced the effect on ad exports. The final design shares inventory across a campaign while preserving each line item’s overrides and Targeted Sends settings.',
      ],
      [
        'Multi-newsletter targeting',
        'Targeting grew from one newsletter per campaign to 35. Each newsletter has its own share-of-voice check.',
      ],
      [
        'Campaign budgets',
        'Frontend lead for the campaign editor redesign. Publishers can now allocate a separate share of the budget to each line item.',
      ],
      [
        'Creative Scheduling',
        'The React editor, Django API and ad export share the schedule. Older API clients can still use saved schedules.',
      ],
      [
        'Sales Pricing',
        'The pricing rollout added the fields the Reporting team needed while keeping commercial terms separate from ad delivery.',
      ],
    ],
    tint: '#ffca91',
    base: '#131212',
    glow: '#5c351b3d',
    next: 'sales-pricing',
  },
  'sales-pricing': {
    label: 'Sales Pricing',
    company: 'Zeta Global',
    area: 'Sponsorship pricing',
    headline: ['One schedule.', 'Three prices.'],
    intro: 'Sales can change how a sponsorship is priced without changing when or how the ad runs.',
    notes: [
      [
        'Separate pricing from delivery',
        'A separate model records flat fees, cost per newsletter drop or CPM. Existing delivery settings still control the ad schedule.',
      ],
      [
        'Engineering role',
        'Technical design and rollout lead for Sales Pricing. Teammates implemented the campaign API changes and the React forms for creating and editing prices.',
      ],
      [
        'Reporting export',
        'The Reporting team helped select the pricing fields. The export now includes those fields alongside the campaign data.',
      ],
      [
        'October rollout',
        'The create and edit forms shipped in October 2026. The team removed the rollout flag from the interface after general availability.',
      ],
    ],
    tint: '#ffd5aa',
    base: '#1b1512',
    glow: '#54341c3e',
    next: 'liveslides',
  },
  liveslides: {
    label: 'LiveClicker',
    company: 'Zeta Global',
    area: 'Vendor integration',
    headline: ['Retrying a', 'redirected upload.'],
    intro:
      'LiveSlides turns a set of images into an animated newsletter ad. Publishers can preview the GIF while the current ad keeps running.',
    notes: [
      [
        'From source images to preview',
        'The Django API uploads the source images to LiveClicker and requests a GIF. The engineering role covered technical design and both the generation and preview APIs.',
      ],
      [
        'Recovering from upload redirects',
        'A signed upload URL could redirect to another storage region. The client now asks for a fresh URL and retries within the original deadline. Tests cover recovery, repeated redirects and timeouts.',
      ],
      [
        'Keep the active ad serving',
        'If a save fails, the publisher can try again while the original ad continues to run.',
      ],
      [
        'Validation',
        'The team completed development and end-to-end testing by December 2, 2026, ahead of the full rollout.',
      ],
    ],
    tint: '#d0c4f1',
    base: '#15121a',
    glow: '#3b27533d',
    next: 'cerberus',
  },
  cerberus: {
    label: 'Cerberus',
    company: 'Zeta Global',
    area: 'Engineering tooling',
    headline: ['The ad vanished', 'between exports.'],
    intro:
      'Cerberus puts campaign settings beside the ad server’s decision. Engineers can trace a missing ad from an XML export to a test request.',
    notes: [
      [
        'Trace what changed',
        'Compare SSP and DSP exports from Stage or Production. Stepping through the intervening versions reveals changes that a comparison of the first and last files would miss.',
      ],
      [
        'Reuse snapshots across scans',
        'The scanner extracts an entity and its related definitions from compressed exports. Each snapshot records the export version, entity and parent context. Overlapping searches reuse those snapshots without decompressing the same files again.',
      ],
      [
        'Debug the serving decision',
        'The SSP test shows a selected creative or a no-ad result. Targeting and auction details link to the raw response so engineers can check the evidence for that decision.',
      ],
      [
        'LiveSlides in practice',
        'During LiveSlides testing, Cerberus captured the debug output used to check whether GIFs kept their animation through ad delivery.',
      ],
    ],
    tint: '#b8e4ef',
    base: '#0c1820',
    glow: '#21475547',
    next: 'publisher-account-migrations',
  },
  'publisher-account-migrations': {
    label: 'Migrations',
    company: 'LiveIntent',
    area: 'Data migrations',
    headline: ['Moving a', 'publisher safely.'],
    intro:
      'Across 13 publisher migrations, inventory, campaigns and permissions moved together. A failure at any step rolled back the entire transfer.',
    notes: [
      [
        'The cost of a partial move',
        'Moving campaigns without their permissions could leave an account split across two publishers. A single transaction keeps all three steps together.',
      ],
      [
        'From script to production',
        'The migrations included BuzzFeed and Dotdash Meredith. Interrupt the example at any step to see what rolls back.',
      ],
    ],
    tint: '#acedd3',
    base: '#0f1218',
    glow: '#12352f45',
    next: 'agentic-ai-playwright-framework',
  },
  'agentic-ai-playwright-framework': {
    label: 'Playwright',
    company: 'Zeta Global',
    area: 'Test automation',
    headline: ['A test the agent', 'should leave red.'],
    intro:
      'Playwright agents plan, write and repair the platform’s first automated tests. A broken feature should still fail the test.',
    notes: [
      [
        'From spec to test',
        'A planner breaks a feature specification into scenarios. A generator turns each scenario into a runnable Playwright test.',
      ],
      [
        'What stays the same',
        'The repair step updates selectors and waits. Here the button’s name changes, but the test still checks that the settings were saved.',
      ],
    ],
    tint: '#ffb982',
    base: '#101419',
    glow: '#2c474b38',
    next: 'creative-mapping-v2',
  },
  'creative-mapping-v2': {
    label: 'Creative Mapping',
    company: 'LiveIntent',
    area: 'Creative Mapping v2',
    headline: ['Placing an ad', 'in a newsletter.'],
    intro:
      'Publishers choose which ads can run in each part of a newsletter, from the top banner to a slot inside a story.',
    notes: [
      [
        'The publisher’s choice',
        'An Angular editor lets publisher operations teams assign a creative to eligible placements.',
      ],
      [
        'From editor to delivery',
        'A REST API saves the placement rules in MySQL. The XML pipeline reads those rules when serving the ad.',
      ],
    ],
    tint: '#ffcb88',
    base: '#0b1619',
    glow: '#15484746',
    next: 'google-ad-manager-native-integration',
  },
  'google-ad-manager-native-integration': {
    label: 'Native ads',
    company: 'LiveIntent',
    area: 'Google Ad Manager',
    headline: ['The New Jersey', 'edition.'],
    intro:
      'Google Ad Manager uses placement and location rules to decide which readers see a native ad in the newsletter.',
    notes: [
      [
        'An ad that belongs in the story',
        'The publisher configures the slot and its audience through the API. The XML export carries both rules into ad delivery.',
      ],
      [
        'A reader across the river',
        'In this example the sponsor targets New York. Readers in New Jersey see the next story in the newsletter instead.',
      ],
    ],
    tint: '#99e6df',
    base: '#0d1519',
    glow: '#0f595536',
    next: 'ad-slot-details-120-1-api-call',
  },
} satisfies Record<EngineeringId, EngineeringCase>;
