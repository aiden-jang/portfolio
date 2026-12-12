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
    headline: ['From a minute to', 'two seconds.'],
    intro:
      'Opening a large ad slot took about 120 requests. I changed the API to return all linked line items in one response.',
    notes: [
      ['The change', 'I replaced a separate request for each line item with a batched endpoint.'],
      [
        'The result',
        'One response supplies the data the page needs. Replay the illustration and drag to compare the two approaches.',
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
    area: 'Platform rewrite',
    headline: ['Rebuilding a', 'live backend.'],
    intro: 'Two of us moved publisher onboarding from PHP to Django REST and React in six months.',
    notes: [
      [
        'One signup, three layers',
        'I built the React components and TypeScript hooks on the client, the Django REST serializers at the API boundary and the PostgreSQL data models.',
      ],
      [
        'Keeping the contract consistent',
        'Owning both ends of the request let me keep the fields on the form aligned with validation and storage while the original system was still live.',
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
    area: 'Publisher tools',
    headline: ['One sponsor,', 'many newsletters.'],
    intro:
      'I built scheduling tools for a sponsorship platform that serves over 100 million impressions a week.',
    notes: [
      [
        'A flexible schedule',
        'One line item can run in multiple newsletters. A newsletter can carry several line items. I designed the data model to support both from launch.',
      ],
      [
        'A pause without a rewrite',
        'I built Django REST endpoints and React controls for blackout periods. Publishers can pause selected ads or exchanges for a set time.',
      ],
    ],
    tint: '#ffca91',
    base: '#131212',
    glow: '#5c351b3d',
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
