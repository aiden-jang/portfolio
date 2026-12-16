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
    headline: ['From about a minute', 'to 2 seconds.'],
    intro:
      'Opening a large ad slot took about 120 requests. I changed the API to return all linked line items in one response.',
    notes: [
      ['The change', 'I replaced a separate request for each line item with a batched endpoint.'],
      [
        'The result',
        'A large ad slot loaded in 2 seconds after batching, down from about 60 seconds. The waterfall illustrates how the two request patterns differ.',
      ],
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
    headline: ['Moving sponsorship', 'inventory.'],
    intro:
      'I moved shared sponsorship inventory from line items to the campaign on a live ad platform serving 45,000+ active newsletters and recording over 20 billion total impressions per month.',
    notes: [
      [
        'What I owned',
        'I led the React campaign wizard refactor, wired inventory edits to the campaign API, and built the Django serializer changes and PostgreSQL backfill.',
      ],
      [
        'Keeping existing campaigns intact',
        'The campaign held the shared inventory. The Django API copied it into line items that inherited it and preserved existing line-item inventory overrides. Targeted Sends was configured on each line item. The ad-serving export kept reading the same line-item records.',
      ],
      [
        'Testing dry run and rollback',
        'I tested that a dry run left the database unchanged and that rolling back a backfill preserved inventory edits made after the run.',
      ],
      [
        'Platform context',
        'Another engineer and I had moved the live backend from PHP to Django REST and PostgreSQL in six months. The sponsorship inventory migration came later, when campaigns needed shared inventory across multiple line items.',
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
    headline: ['Leading Direct', 'Sold Sponsorships.'],
    intro:
      'I led major parts of Direct Sold Sponsorships from technical design through production.',
    notes: [
      [
        'The Washington Post inventory change',
        'The Washington Post asked for more control over inventory and targeted sends. Its sponsorships were projected to serve millions of impressions a week. I traced the impact on ad exports and built a proof of concept. In the shipped design, line items inherited shared inventory from the campaign, existing inventory overrides stayed in place, and Targeted Sends was configured per line item. Before implementation, I scoped the backfill, dry run, and rollback so we could protect existing campaigns.',
      ],
      [
        'Multi-newsletter targeting',
        'I expanded targeting from one newsletter to up to 35 and added share-of-voice safeguards for each newsletter.',
      ],
      [
        'Multiple line items',
        'I led the frontend refactor that let users allocate budgets across multiple line items in a single campaign.',
      ],
      [
        'Creative Scheduling',
        'I shipped Creative Scheduling across React, Django, and the ad-serving export while preserving saved schedules for older API clients.',
      ],
      [
        'Sales Pricing',
        'I led the Sales Pricing rollout and exported the fields the Reporting team needed, keeping commercial terms separate from ad delivery.',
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
    headline: ['Designing pricing', 'for sponsorships.'],
    intro:
      'I wrote the technical design for Sponsorship Sales Pricing, scoped the create and edit work for teammates, and led the October 2026 rollout.',
    notes: [
      [
        'Separate pricing from delivery',
        'Sales needed to record flat fees, cost per newsletter drop, and CPM. I designed a separate pricing model so commercial terms could be recorded while the existing settings continued to control ad delivery.',
      ],
      [
        'Scope the work for the team',
        'I broke the design into campaign API changes and React create and edit flows. Teammates built those pieces from the design, and I took the workflow through rollout.',
      ],
      [
        'Reporting export',
        'I worked with the Reporting team to identify the pricing fields they needed and added those fields to the export so they could use them in their reports.',
      ],
      [
        'October rollout',
        'The team shipped the create and edit flows in October. I removed the UI rollout flag check after general availability.',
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
    headline: ['Integrating LiveClicker', 'into newsletter ads.'],
    intro:
      'I led the technical design for integrating LiveClicker’s LiveSlides feature into our newsletter ad platform and built the Django APIs for GIF generation and preview.',
    notes: [
      [
        'From source images to preview',
        'The Django API uploads source images to LiveClicker and requests an animated preview. I designed the creative enhancement model and evaluated per-slide links and downstream ad delivery.',
      ],
      [
        'Recovering from upload redirects',
        'An image upload could fail when LiveClicker’s signed URL redirected to a different storage region. I changed the shared client to request a fresh upload URL and retry within a single time budget. I added tests for successful recovery, repeated redirects, and an expired deadline.',
      ],
      [
        'Keep the active ad serving',
        'The preview API generates a GIF for the publisher to inspect while the existing ad keeps serving. If the save fails, the publisher can retry.',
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
    headline: ['Tracing XML changes', 'and ad serving.'],
    intro:
      'I built Cerberus in React and Node.js to bring XML exports and ad-serving debug output into one place. Engineers can follow a campaign from its exported settings to the result of an ad-serving test.',
    notes: [
      [
        'Trace what changed',
        'Cerberus lets me inspect an entity and its related definitions in SSP and DSP exports from Stage or Production. I can compare the start and end of a time range or step through the exports to see changes that were later reverted.',
      ],
      [
        'Reuse snapshots across scans',
        'I built the history scanner to extract the requested entity and its related definitions from compressed exports. It saves compact snapshots keyed by export version, entity, and parent context, so overlapping searches can skip decompressing exports they have already scanned.',
      ],
      [
        'Debug the serving decision',
        'I added SSP test requests that show the selected creative or a no-ad result, along with the targeting and auction details reported by the ad server. Cerberus links those details to the raw response so I can check the evidence behind the result.',
      ],
      [
        'LiveSlides in practice',
        'I used Cerberus to capture debug output while checking whether LiveSlides GIFs kept their animation through ad delivery.',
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
    headline: ['13 migrations,', 'one rule.'],
    intro:
      'I moved inventory, campaigns and permissions together. If one step failed, the entire transfer rolled back.',
    notes: [
      [
        'The cost of a partial move',
        'An account could end up with its campaigns in one place and its permissions in another. I wrapped the changes in a single transaction.',
      ],
      [
        'From script to production',
        'I wrote and ran the migration scripts for publishers including BuzzFeed and Dotdash Meredith. Try interrupting the example at each step.',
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
    headline: ['Tests that', 'adapt.'],
    intro:
      'I built our first automated tests with Playwright agents that plan, write and repair them.',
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
    headline: ['An editor for', 'ad placements.'],
    intro:
      'I built the editor, API and database schema that let publishers choose where each ad appears in a newsletter.',
    notes: [
      [
        'The publisher’s choice',
        'Publisher operations teams needed to map a creative to eligible placements. I built an Angular editor to make those choices explicit.',
      ],
      [
        'From editor to delivery',
        'I designed the MySQL schema and REST API. The saved placement rules feed the XML pipeline that serves the ad.',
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
    headline: ['One ad,', 'two states.'],
    intro:
      'I connected Google Ad Manager to our XML delivery system so publishers could choose where native ads appear.',
    notes: [
      [
        'An ad that belongs in the story',
        'A native placement needs the right slot and an eligible reader. I built the endpoints that let publishers configure both.',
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
