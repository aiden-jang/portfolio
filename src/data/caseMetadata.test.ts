import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { caseMetadata } from '../../scripts/case-metadata';
import { evidenceHref, storyIds } from '../ui/creative/storyRoutes';

it('exposes the same canonical case links in the sitemap, Work fallback and client', () => {
  const sitemap = readFileSync('public/sitemap.xml', 'utf8');
  const index = readFileSync('work/index.html', 'utf8');
  const paths = storyIds.map((id) => evidenceHref(id, undefined, '/'));
  const indexed = [
    ...sitemap.matchAll(/<loc>https:\/\/www\.aidenjang\.com(\/cases\/[^<]+)<\/loc>/g),
  ];
  const links = [...index.matchAll(/href="(\/cases\/[^"]+)"/g)];
  expect(indexed.map((match) => match[1]).sort()).toEqual([...paths].sort());
  expect(links.map((match) => match[1]).sort()).toEqual([...paths].sort());
});

it('gives each case its own locally backed image and matching share metadata', () => {
  const images = new Set<string>();
  const titles = new Set<string>();
  for (const id of storyIds) {
    const { url, attributes } = caseMetadata(id);
    expect(url).toBe('https://www.aidenjang.com' + evidenceHref(id, undefined, '/'));
    expect(attributes['og:url']).toBe(url);
    expect(attributes['og:type']).toBe('article');
    for (const field of ['title', 'description', 'image', 'image:alt']) {
      expect(attributes['og:' + field]).toBeTruthy();
      expect(attributes['og:' + field]).toBe(attributes['twitter:' + field]);
    }
    const image = new URL(attributes['og:image']);
    expect(image.origin).toBe(new URL(url).origin);
    expect(readFileSync('public' + image.pathname).byteLength).toBeGreaterThan(0);
    images.add(image.href);
    titles.add(attributes['og:title']);
  }
  expect(images.size).toBe(storyIds.length);
  expect(titles.size).toBe(storyIds.length);
});
