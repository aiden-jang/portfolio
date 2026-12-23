export const requestBatch = {
  count: 120,
  title: 'One request for the whole ad slot.',
  summary:
    'I batched the line items so a large ad slot loads in one API call instead of about 120.',
  result: 'The page now gets all linked line items in one response.',
} as const;
