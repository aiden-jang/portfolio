export const requestBatch = {
  count: 120,
  title: 'One request for the whole ad slot.',
  summary:
    'I changed the API to return every linked line item in one response. A large ad slot used to take about 120 requests.',
  result: 'The page now gets all linked line items in one response.',
} as const;
