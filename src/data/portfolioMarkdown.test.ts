import { expect, test } from 'vitest';
import { portfolioMarkdown } from './portfolioMarkdown';
import { projectDestinations } from './projectDestinations';
import { caseSlugs } from '../ui/creative/storyRoutes';

test('the plain text profile links every case once and credits the Iodine contribution', () => {
  const host = 'https://www.aidenjang.com';
  const links = portfolioMarkdown.match(/https:\/\/www\.aidenjang\.com\/cases\/[^/]+\//g) ?? [];
  const cases = new Set([
    ...Object.values(caseSlugs).map((slug) => host + '/cases/' + slug + '/'),
    ...projectDestinations.map((project) => host + project.reader),
  ]);
  expect(links.sort()).toEqual([...cases].sort());
  expect(portfolioMarkdown).toContain('Iodine (open-source contribution)');
  expect(portfolioMarkdown).toContain('github.com/hyunwookshin/iodine/');
  expect(portfolioMarkdown).toContain('https://www.aidenjang.com/Aiden_Jang_Resume.pdf');
  expect(portfolioMarkdown).toContain('me@aidenjang.com');
});
