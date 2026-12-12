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
      'How I batched 120 requests into one and cut load time from a minute to two seconds.',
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
      'I moved inventory, campaigns and permissions together so a failed transfer could roll back.',
  },
  'ad-slot-details-120-1-api-call': {
    label: 'Ad Slot Details',
    title: 'Ad Slot Details went from about a minute to two seconds.',
    role: 'Opening a large ad slot took about 120 requests. I changed the API to return all linked line items in one response.',
    next: 'monolith-django-rest-react-rewrite',
    nextLabel: 'How two engineers replaced a live publisher backend',
    nextMetric: '30,000+',
    nextUnit: 'newsletters served',
    nextDetail: 'I built the data models, API serializers and React components over six months.',
  },
} as const;
