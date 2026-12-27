export const requestBatch = {
  count: 120,
  title: 'One request for the whole ad slot.',
  summary:
    'A large ad slot used to take about 120 API calls to load its line items. Now it takes one.',
  result: 'The page now gets all linked line items in one response.',
} as const;
