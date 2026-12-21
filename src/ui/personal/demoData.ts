export const apps = ['worth', 'owewell', 'bloomnote', 'wherever'] as const;

export const money = (cents: number) => '$' + (cents / 100).toFixed(2);
export const total = 4801;
export const bill = [
  [1, 2],
  [1, 3],
  [2, 3],
].map(([parts, shares]) => {
  const due = Math.round((total * parts) / shares);
  return { label: parts + ' of ' + shares, due: money(due), rest: money(total - due) };
});

export const verdicts = [
  {
    label: 'Favorite',
    again: 'Yes, again.',
    face: 'M70 91q7-10 15 0m20 0q7-10 14 0m-34 21q9 12 20 0',
    feedback: 'Keep these on the short list.',
  },
  {
    label: 'Meh',
    again: 'It was fine.',
    face: 'M72 90h10m25 0h10m-31 25h18',
    feedback: 'Good enough, easy to forget.',
  },
  {
    label: 'Not again',
    again: 'Try something else.',
    face: 'M72 87l10 3m25 0 10-3m-30 30q8-10 16 0',
    feedback: 'Skip these on the next visit.',
  },
];
