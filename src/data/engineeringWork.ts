import type { WorkDetail } from '../types';

export const ENGINEERING_WORK: WorkDetail[] = [
  {
    title: 'Monolith → Django REST + React rewrite',
    navigationTitle: 'PHP rewrite',
    displayTitle: 'Replacing a live publisher backend',
    context: 'Zeta Global · 2024–present',
    showByline: true,
    summary:
      'In six months, another engineer and I replaced the PHP backend for publisher onboarding. I owned the PostgreSQL models, Django serializers, and the React components and TypeScript hooks that used that data.',
    body: [
      'We moved publisher onboarding from a PHP monolith to Django REST and PostgreSQL while keeping the platform live. The platform serves 45,000+ active newsletters and records over 20 billion total impressions per month.',
      'I owned PostgreSQL models and Django serializers alongside React and TypeScript components and hooks. Working across the API and interface kept the data contract consistent during the migration.',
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
    title: 'LiveSlides',
    displayTitle: 'Building animated creative previews',
    context: 'Zeta Global',
    summary:
      'I led the feasibility work and technical design for animated newsletter creatives, then built the Django APIs for GIF generation and preview.',
    body: [
      'I designed the creative enhancement model and evaluated GIF generation, per-slide click URLs, and downstream delivery with LiveClicker.',
      'I implemented the generation and preview APIs so a publisher could generate and inspect a GIF while the existing ad kept serving. A failed save leaves the publisher free to retry.',
      'The team completed end-to-end testing by December 2, 2026, ahead of the full rollout.',
    ],
    stack: ['Django', 'Python', 'REST'],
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
