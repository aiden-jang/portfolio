export const requestBatch = {
  count: 120,
  title: 'One request for the whole ad slot.',
  summary:
    'A large ad slot took about 120 requests. I changed the API to return all its line items together.',
  result: 'The page now gets all linked line items in one response.',
} as const;
