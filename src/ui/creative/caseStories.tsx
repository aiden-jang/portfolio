import { ControlIcon } from '../ControlIcon';

export const stories = {
  everythingisfine: {
    label: 'meanwhile.',
    title: 'One quake. Two depths.',
    role: 'I built the event matching that keeps both agencies’ measurements attached to the same quake.',
    next: 'ad-slot-details-120-1-api-call',
    nextLabel: 'Ad Slot Details',
    nextMetric: (
      <>
        120
        <span className="sr-only"> to </span>
        <ControlIcon name="arrow" />1
      </>
    ),
    nextUnit: 'API requests',
    nextDetail: 'Batching API requests cut load time from about a minute to two seconds.',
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
    role: (
      <>
        For a large ad slot, the browser made around 120 requests before the page was ready. At{' '}
        <span data-nosnippet>Zeta Global</span>, I changed the API to return the linked line items
        in one response.
      </>
    ),
    next: 'monolith-django-rest-react-rewrite',
    nextLabel: 'How two engineers replaced a live publisher backend',
    nextMetric: '30,000+',
    nextUnit: 'newsletters served',
    nextDetail: 'I built the data models, API serializers and React components over six months.',
  },
} as const;
