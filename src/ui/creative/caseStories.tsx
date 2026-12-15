export const stories = {
  everythingisfine: {
    label: 'meanwhile.',
    title: 'One quake. Two depths.',
    role: 'I built the event matching that keeps both agencies’ measurements attached to the same quake.',
    next: 'ad-slot-details-120-1-api-call',
    nextLabel: 'Ad Slot Details',
    nextMetric: '120 → 1',
    nextUnit: 'API requests',
    nextDetail:
      'How I batched linked line-item requests and cut load time from 21 seconds to 6 in a recorded comparison.',
  },
  iodine: {
    label: 'iodine',
    title: 'An edit you can take back.',
    role: 'I contributed scoped terminal approvals, edit recovery and clickable file paths to the open-source IDE.',
    next: 'publisher-account-migrations',
    nextLabel: 'Publisher migrations',
    nextMetric: '13',
    nextUnit: 'account migrations',
    nextDetail:
      'I ran 13 migrations. See how a failed transfer rolls back without leaving a partial move.',
  },
  'ad-slot-details-120-1-api-call': {
    label: 'Ad Slot Details',
    title: 'Ad Slot Details loaded in 6 seconds instead of 21.',
    role: 'Opening a large ad slot took about 120 requests. I changed the API to return all linked line items in one response.',
    next: 'monolith-django-rest-react-rewrite',
    nextLabel: 'Sponsorship inventory migration',
    nextMetric: '45,000+',
    nextUnit: 'newsletters served',
    nextDetail:
      'Trace how I moved sponsorship inventory to the campaign while existing ad exports kept working.',
  },
} as const;
