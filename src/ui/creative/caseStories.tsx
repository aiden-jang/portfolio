import { requestBatch } from '../../data/requestBatch';
export const stories = {
  meanwhile: {
    label: 'meanwhile.',
    title: 'One earthquake. Two depths.',
    role: 'Reports from USGS and EMSC share one marker on the globe. Each keeps its own depth estimate.',
    next: 'ad-slot-details-120-1-api-call',
    nextLabel: 'Ad Slot Details',
    nextMetric: '120 → 1',
    nextUnit: 'API requests',
    nextDetail: requestBatch.summary,
  },
  iodine: {
    label: 'iodine',
    title: 'What happens after Undo?',
    role: 'Contributions to this open-source IDE also include scoped terminal approvals and clickable file paths.',
    next: 'publisher-account-migrations',
    nextLabel: 'Publisher migrations',
    nextMetric: '13',
    nextUnit: 'account migrations',
    nextDetail: 'Interrupt a publisher transfer to see how the entire transaction rolls back.',
  },
  'ad-slot-details-120-1-api-call': {
    label: 'Ad Slot Details',
    title: requestBatch.title,
    role: 'A large ad slot once needed about 120 API calls. One response now contains every linked line item.',
    next: 'monolith-django-rest-react-rewrite',
    nextLabel: 'Sponsorship inventory migration',
    nextMetric: '45,000+',
    nextUnit: 'newsletters served',
    nextDetail: 'Follow a change to campaign inventory from the editor to the live ad export.',
  },
} as const;
