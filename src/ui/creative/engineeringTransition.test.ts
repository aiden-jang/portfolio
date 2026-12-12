// @vitest-environment jsdom
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { MigrationDiagram } from '../MigrationDiagram';
import { PublisherStack } from '../PublisherStack';
import { stories } from './caseStories';
import { prepareEngineeringTransition } from './engineeringTransition';
import { NextCase } from './NextCase';
import { storyHref } from './storyRoutes';

let draw: FrameRequestCallback;

beforeEach(() => {
  vi.stubGlobal('matchMedia', () => ({ matches: false }));
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
    draw = callback;
    return 123;
  });
  vi.stubGlobal('cancelAnimationFrame', vi.fn());
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue(
    new DOMRect(0, 10, 660, 350),
  );
});

afterEach(() => {
  window.dispatchEvent(new Event('resize'));
  document.body.replaceChildren();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

const from = ['iodine', 'ad-slot-details-120-1-api-call'] as const;
for (const id of from) {
  const target = stories[id].next;
  const href = storyHref(target, undefined, '/');
  const poster = renderToStaticMarkup(createElement(NextCase, { id, href }));
  const diagram = renderToStaticMarkup(
    id === 'iodine' ? createElement(MigrationDiagram) : createElement(PublisherStack, { step: 0 }),
  );
  it('lands the ' + id + ' preview on its linked diagram', () => {
    document.body.innerHTML = poster;
    expect(document.querySelector('.creative-case-next > a')?.getAttribute('href')).toBe(href);
    const start = prepareEngineeringTransition(target);
    document.body.innerHTML = diagram;
    start?.();
    const overlay = document.querySelector('.engineering-transfer');
    expect(overlay?.getAttribute('aria-hidden')).toBe('true');
    expect(overlay?.querySelectorAll('[data-slot]')).toHaveLength(id === 'iodine' ? 6 : 3);
    draw(performance.now() + 500);
    expect(overlay?.querySelector('[data-slot]')?.getAttribute('style')).toContain('scale');
    draw(performance.now() + 1500);
    expect(overlay?.isConnected).toBe(false);
  });

  it('restores the ' + id + ' preview when a reverse transition is interrupted', () => {
    document.body.innerHTML = diagram;
    const start = prepareEngineeringTransition(target, true);
    document.body.innerHTML = poster;
    const art = document.querySelector<SVGElement>('.engineering-preview-art')!;
    start?.();
    expect(art.style.visibility).toBe('hidden');
    window.dispatchEvent(new Event('resize'));
    expect(art.style.visibility).toBe('');
    expect(document.querySelector('.engineering-transfer')).toBeNull();
    expect(cancelAnimationFrame).toHaveBeenCalledWith(123);
  });
}

it('skips offscreen previews and honors reduced motion', () => {
  const id = 'iodine';
  const target = stories[id].next;
  document.body.innerHTML = renderToStaticMarkup(
    createElement(NextCase, { id, href: storyHref(target) }),
  );
  vi.mocked(Element.prototype.getBoundingClientRect).mockReturnValueOnce(
    new DOMRect(0, -400, 660, 350),
  );
  expect(prepareEngineeringTransition(target)).toBeUndefined();
  vi.stubGlobal('matchMedia', () => ({ matches: true }));
  expect(prepareEngineeringTransition(target)).toBeUndefined();
});
