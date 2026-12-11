export const stories = {
  everythingisfine: {
    label: 'meanwhile.',
    title: 'One quake. Two depths.',
    role: 'I built the event matching that keeps both agencies’ measurements attached to the same quake.',
    next: 'ad-slot-details-120-1-api-call',
    nextLabel: 'See the batching decision',
    nextDetail:
      'The batching case also brings related records together while keeping the data the interface needs.',
  },
  iodine: {
    label: 'iodine',
    title: 'An edit you can take back.',
    role: 'I contributed scoped terminal approvals, edit recovery and clickable file paths to the open-source IDE.',
    next: 'publisher-account-migrations',
    nextLabel: 'Read about transactional publisher migrations',
    nextDetail: (
      <>
        At <span data-nosnippet>LiveIntent</span>, the same concern with recovery shaped how I moved
        publisher data between accounts.
      </>
    ),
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
    nextDetail:
      'See how I took ownership across the database, API, and interface in a six-month rewrite.',
  },
} as const;
