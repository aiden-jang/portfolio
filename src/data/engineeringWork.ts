import type { WorkDetail } from '../types';

export const ENGINEERING_WORK: WorkDetail[] = [
  {
    slug: 'monolith-django-rest-react-rewrite',
    title: 'Sponsorship inventory migration',
    navigationTitle: 'Inventory migration',
    displayTitle: 'Moving sponsorship inventory on a live platform',
    context: 'Zeta Global · 2024–present',
    showByline: true,
    summary:
      'I moved sponsorship inventory to the campaign across the React wizard, Django API, and PostgreSQL, keeping line-item inventory available to the ad-serving export.',
    body: [
      'The old wizard created a placeholder line item to hold campaign inventory. I refactored the React workflow and its save logic so a campaign could hold inventory and the wizard could create the first real line item on save.',
      'The API copied campaign inventory to line items that inherited it. Items with their own inventory kept their settings, and existing ad-serving exports continued to read line-item records.',
      'The backfill dry run uses a transaction and rolls it back. The rollback removes rows inserted by the selected run and skips campaigns edited afterward. I tested that a dry run leaves data unchanged, a second run makes no changes, and rollback preserves later edits.',
    ],
    stack: ['Django', 'Python', 'REST', 'PostgreSQL', 'React', 'TypeScript'],
  },
  {
    title: 'Agentic AI Playwright framework',
    navigationTitle: 'UI tests',
    displayTitle: 'Tests that adapt to a changing UI',
    context: 'Zeta Global',
    showByline: true,
    summary: 'I built the platform’s first automated tests using Playwright agents.',
    body: [
      'A planner turns a feature specification into scenarios. A generator writes runnable Playwright specs, and a repair stage updates selectors and waits when the interface changes.',
      'I started it as a research project for a platform without automated tests. It became the first automated coverage and continued running after the frontend moved into a monorepo during the Angular-to-React migration.',
    ],
    stack: ['Playwright', 'TypeScript', 'Claude API', 'Node.js'],
  },
  {
    title: 'Ad Slot Details: 120 → 1 API call',
    navigationTitle: '120 → 1',
    context: 'Zeta Global',
    summary:
      'I batched repeated API calls for Ad Slot Details. In a recorded comparison, page load fell from 21 seconds to 6.',
    body: [
      'The page fetched each linked line item separately. I replaced those requests with one batched endpoint returning the joined data the interface needs.',
      'The change removed repeated round-trips on a page used daily by ad operations and clients.',
    ],
    stack: ['Django', 'REST', 'React', 'TypeScript', 'PostgreSQL'],
  },
  {
    slug: 'sponsorships-audience-extension-blackout-periods',
    title: 'Direct Sold Sponsorships',
    navigationTitle: 'Sponsorships',
    displayTitle: 'Leading Direct Sold Sponsorships',
    context: 'Zeta Global',
    summary:
      'I led major parts of Direct Sold Sponsorships from technical design through production. I expanded targeting to up to 35 newsletters and led the workflow that lets users budget across multiple line items.',
    body: [
      'I expanded targeting from one newsletter to up to 35 and added share-of-voice safeguards for each newsletter. I led the frontend refactor that let users allocate budgets across multiple line items in a single campaign.',
      'I shipped Creative Scheduling across React, Django, and the ad-serving export while preserving saved schedules for older API clients. I led the Sales Pricing rollout and exported the fields the Reporting team needed, keeping commercial terms separate from ad delivery.',
      'I also built Django REST APIs and React interfaces for Audience Extension and Blackout Periods.',
    ],
    stack: ['Django', 'REST', 'PostgreSQL', 'React', 'TypeScript'],
  },
  {
    title: 'Sales Pricing',
    displayTitle: 'Designing pricing for sponsorships',
    context: 'Zeta Global',
    summary:
      'I wrote the technical design for Sponsorship Sales Pricing, scoped the create and edit work for teammates, and led the October 2026 rollout.',
    body: [
      'Sales needed to record flat fees, cost per newsletter drop, and CPM. I designed a separate pricing model so commercial terms could be recorded while the existing settings continued to control ad delivery.',
      'I broke the design into campaign API changes and React create and edit flows. Teammates built those pieces from the design, and I took the workflow through rollout.',
      'I worked with the Reporting team to identify the pricing fields they needed and added those fields to the export so they could use them in their reports. The team shipped the create and edit flows in October. I removed the UI rollout flag check after general availability.',
    ],
    stack: ['React', 'TypeScript', 'Django', 'REST'],
  },
  {
    title: 'LiveSlides',
    displayTitle: 'Integrating LiveClicker into newsletter ads',
    context: 'Zeta Global',
    summary:
      'I led the technical design for integrating LiveClicker’s LiveSlides feature into our newsletter ad platform and built the Django APIs for GIF generation and preview.',
    body: [
      'An image upload could fail when LiveClicker’s signed URL redirected to a different storage region. I changed the shared client to request a fresh upload URL and retry within a single time budget. I added tests for successful recovery, repeated redirects, and an expired deadline.',
      'I implemented the generation and preview APIs so a publisher could generate and inspect a GIF while the existing ad kept serving. A failed save leaves the publisher free to retry.',
      'The team completed end-to-end testing by December 2, 2026, ahead of the full rollout.',
    ],
    stack: ['Django', 'Python', 'REST'],
  },
  {
    title: 'Cerberus',
    displayTitle: 'Tracing XML changes and ad serving',
    context: 'Zeta Global',
    summary:
      'I built an internal tool to trace changes across SSP and DSP XML exports and debug SSP ad serving in Stage and Production.',
    body: [
      'For a line item, the history scanner follows its creatives, assets, and targeted sections in each export. Reusing cached snapshots avoids rescanning shared exports for the same entity and parent context.',
      'The history view flags unreadable exports as gaps. Engineers can save checks for exact field values and run them against newer exports.',
      'Ad-serving results show the returned IDs and decision evidence from the debug response. The XML export recorded at the start of a run is a reference for inspection.',
    ],
    stack: ['React', 'TypeScript', 'Node.js', 'AWS S3', 'XML'],
  },
  {
    title: 'Creative Mapping v2',
    navigationTitle: 'Creative mapping',
    context: 'LiveIntent · 2023–2024',
    showByline: true,
    summary:
      'I built the editor, API and database schema that let publishers choose where each ad appears.',
    body: [
      'I designed the MySQL schema, built the REST API and delivered the Angular editor that publisher operations uses to map creatives to ad placements. Those rules feed the XML ad-serving pipeline.',
      'Related work included third-party demand controls, publisher migrations and a search-endpoint performance fix.',
    ],
    stack: ['MySQL', 'PHP', 'REST', 'Angular', 'TypeScript', 'XML'],
  },
  {
    title: 'Google Ad Manager native integration',
    navigationTitle: 'Ad Manager',
    context: 'LiveIntent · 2022–2023',
    showByline: true,
    summary:
      'I built the endpoints and location targeting that connect native ad slots to Google Ad Manager.',
    body: [
      'I built the endpoints, geo-targeting and Native Ad Slot support connecting Google Ad Manager to the XML ad-serving pipeline.',
    ],
    stack: ['REST', 'XML', 'PHP', 'Google Ad Manager'],
  },
  {
    title: 'Publisher account migrations',
    showByline: true,
    navigationTitle: 'Migrations',
    context: 'LiveIntent · 2023–2024',
    summary: 'Ran 13 publisher migrations, including BuzzFeed and Dotdash Meredith.',
    body: [
      'I wrote transactional scripts to move inventory, campaigns and permissions between publisher accounts. The migrations included BuzzFeed and Dotdash Meredith.',
    ],
    stack: ['SQL', 'MySQL', 'Data migrations'],
  },
];
