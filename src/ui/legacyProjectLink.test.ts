import { expect, it } from 'vitest';
import { currentProjectLink } from './legacyProjectLink';

it('maps old Meanwhile bookmarks and shares without changing unrelated state', () => {
  const base = 'https://www.aidenjang.com/';
  for (const [old, current] of [
    ['#work/everythingisfine', '#work/meanwhile'],
    ['work/#row-everythingisfine', 'work/#row-meanwhile'],
    ['work/#row-demo-everythingisfine', 'work/#row-demo-meanwhile'],
    ['?story=everythingisfine&agency=EMSC', '?story=meanwhile&agency=EMSC'],
    [
      '?car=3&preview=everythingisfine:0#project-everythingisfine',
      '?car=3&preview=meanwhile%3A0#project-meanwhile',
    ],
    ['cases/meanwhile/?indexRow=demo-everythingisfine', 'cases/meanwhile/?indexRow=demo-meanwhile'],
  ]) {
    expect(currentProjectLink(base + old)).toBe(base + current);
  }
});

it('leaves unrelated parameters, partial matches and current links alone', () => {
  for (const suffix of [
    '?story=everythingisfine2',
    '?q=everythingisfine#other',
    'cases/meanwhile/',
    '?preview=meanwhile:0',
  ]) {
    const url = 'https://www.aidenjang.com/' + suffix;
    expect(currentProjectLink(url)).toBe(url);
  }
});
