import { requestBatch } from './requestBatch';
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
      'Campaigns now share inventory across line items. Existing overrides and ad exports still work.',
    body: [
      'The old React wizard needed a placeholder line item to hold inventory. The new wizard saves inventory on the campaign and creates the first real line item on save.',
      'The API copied campaign inventory to line items that inherited it. Items with their own inventory kept their settings, and existing ad-serving exports continued to read line-item records.',
      'A dry run rolls back the transaction. Tests check that it leaves no changes, that a second run adds no rows and that rollback skips campaigns edited after the backfill.',
    ],
    stack: ['Django', 'Python', 'REST', 'PostgreSQL', 'React', 'TypeScript'],
  },
  {
    title: 'Agentic AI Playwright framework',
    navigationTitle: 'UI tests',
    displayTitle: 'Tests that adapt to a changing UI',
    context: 'Zeta Global',
    showByline: true,
    summary: 'Playwright agents plan, write and repair tests for a changing interface.',
    body: [
      'A planner turns a feature specification into scenarios. A generator writes runnable Playwright specs, and a repair stage updates selectors and waits when the interface changes.',
      'A research prototype became the platform’s first automated test suite. It kept running after the frontend moved into a monorepo during the Angular-to-React migration.',
    ],
    stack: ['Playwright', 'TypeScript', 'Claude API', 'Node.js'],
  },
  {
    title: 'Ad Slot Details: 120 → 1 API call',
    navigationTitle: '120 → 1',
    context: 'Zeta Global',
    summary: requestBatch.summary,
    body: [
      'A Django REST endpoint joins the records on the server. The browser receives the data it needs in a single response.',
      'The change removed repeated round-trips on a page used daily by ad operations and clients.',
    ],
    stack: ['Django', 'REST', 'React', 'TypeScript', 'PostgreSQL'],
  },
  {
    slug: 'sponsorships-audience-extension-blackout-periods',
    title: 'Direct Sold Sponsorships',
    navigationTitle: 'Sponsorships',
    displayTitle: 'Direct Sold Sponsorships',
    context: 'Zeta Global',
    summary:
      'One campaign can reach up to 35 newsletters and split its budget across multiple line items.',
    body: [
      'Each newsletter has a separate share-of-voice check. The frontend work focused on dividing a campaign budget across its line items.',
      'Creative Scheduling carries saved schedules through React, Django and the ad export, including for older API clients. Sales Pricing makes commercial terms available to Reporting without changing delivery.',
      'React interfaces and Django REST APIs also support Audience Extension and Blackout Periods.',
    ],
    stack: ['Django', 'REST', 'PostgreSQL', 'React', 'TypeScript'],
  },
  {
    title: 'Sales Pricing',
    displayTitle: 'Designing pricing for sponsorships',
    context: 'Zeta Global',
    summary: 'Sales teams can price the same schedule three ways without changing how the ads run.',
    body: [
      'A separate pricing model records flat fees, cost per newsletter drop and CPM. The existing settings still control delivery.',
      'The technical design split implementation between the campaign API and the React forms for creating and editing prices. Teammates built those pieces against the same model.',
      'The export includes the pricing fields selected with Reporting. The team released both forms in October 2026 and removed the rollout flag after general availability.',
    ],
    stack: ['React', 'TypeScript', 'Django', 'REST'],
  },
  {
    title: 'LiveSlides',
    displayTitle: 'Integrating LiveClicker into newsletter ads',
    context: 'Zeta Global',
    summary:
      'Publishers can turn images into a LiveSlides GIF and preview the animation before replacing a live newsletter ad.',
    body: [
      'A signed upload URL can redirect to another storage region. The client requests a fresh URL and retries within the original deadline. Tests cover recovery, repeated redirects and timeout.',
      'The Django APIs use a shared model for creative enhancements. Design work included evaluating links on individual slides and checking how the GIF travels through ad delivery.',
      'The team completed end-to-end testing by December 2, 2026, ahead of the full rollout.',
    ],
    stack: ['Django', 'Python', 'REST'],
  },
  {
    title: 'Cerberus',
    displayTitle: 'Tracing XML changes and ad serving',
    context: 'Zeta Global',
    summary:
      'Cerberus traces changes across SSP and DSP XML exports and shows how the SSP handled a test request in Stage or Production.',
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
    summary: 'An editor for choosing where ads can appear in a newsletter.',
    body: [
      'Publisher operations teams map creatives to placements in Angular. A REST API stores the rules in MySQL for the XML ad-serving pipeline.',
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
      'Google Ad Manager serves native ads according to the reader’s location and the publisher’s placement rules.',
    body: [
      'The publisher configures the native slot and its geographic targeting through the API. The XML export carries both settings into ad delivery.',
    ],
    stack: ['REST', 'XML', 'PHP', 'Google Ad Manager'],
  },
  {
    title: 'Publisher account migrations',
    showByline: true,
    navigationTitle: 'Migrations',
    context: 'LiveIntent · 2023–2024',
    summary: '13 publisher account migrations, including BuzzFeed and Dotdash Meredith.',
    body: [
      'A transaction moves inventory, campaigns and permissions to the new account. If any step fails, all three changes roll back.',
    ],
    stack: ['SQL', 'MySQL', 'Data migrations'],
  },
];
