// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { EngineeringDiagram } from '../../signal/EngineeringDiagram';
import { EngineeringStories } from './EngineeringStories';
import { OpenEvidence, type OpenEvidenceLink } from '../creative/evidenceNavigation';
import { caseStudyLane, experience } from '../../data/workBrowsing';
import { workId } from '../../data/workItems';
import { storyAtLocation, caseSlugs } from '../creative/storyRoutes';

let host: HTMLElement;
let root: Root;
beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  host = document.createElement('div');
  document.body.append(host);
  root = createRoot(host);
});
afterEach(() => {
  act(() => root.unmount());
  host.remove();
  vi.unstubAllGlobals();
});

function render(work = false, open: OpenEvidenceLink | null = null) {
  act(() =>
    root.render(
      createElement(
        OpenEvidence.Provider,
        { value: open },
        createElement(EngineeringStories, { diagram: work ? EngineeringDiagram : undefined }),
      ),
    ),
  );
  return [...host.querySelectorAll<HTMLAnchorElement>('[data-work-row]')];
}

function preview() {
  return host.querySelector<HTMLAnchorElement>('.engineering-preview')!;
}

it('keeps every engineering story in order and opens the batching overview from Work', () => {
  const lane = caseStudyLane(experience.lead!).map(workId);
  expect(render(false).map((link) => storyAtLocation(link))).toEqual([...lane.slice(1), lane[0]]);
  const pages = render(true);
  expect(pages.map((link) => link.pathname)).toEqual(
    [
      lane[0],
      'monolith-django-rest-react-rewrite',
      ...lane.slice(1).filter((id) => id !== 'monolith-django-rest-react-rewrite'),
    ].map((id) => {
      if (!(id in caseSlugs)) throw new Error('Unknown story ' + id);
      const slug = caseSlugs[id as keyof typeof caseSlugs];
      return (slug === 'request-batching' ? '/work/' : '/cases/') + slug + '/';
    }),
  );
  expect(host.querySelector('[data-work-row="request-batching"]')?.getAttribute('href')).toBe(
    '/work/request-batching/',
  );
});

it('opens the focused story from the visual preview with the same evidence route', () => {
  const open = vi.fn<OpenEvidenceLink>((event) => {
    event.preventDefault();
    return true;
  });
  const [first, second] = render(false, open);
  expect(preview().href).toBe(first.href);
  act(() => second.focus());
  expect(preview().href).toBe(second.href);
  expect(preview().querySelector('img')).toBeNull();
  expect(preview().querySelector('[data-diagram] svg')).not.toBeNull();
  expect(preview().querySelector('[data-diagram]')?.getAttribute('data-diagram')).toBe(
    second.pathname.split('/')[2],
  );
  act(() => preview().click());
  expect(open.mock.calls[0][1]).toBe(second.dataset.workRow);
  act(() => first.click());
  expect(open.mock.calls[1][1]).toBe(first.dataset.workRow);
});

it('keeps the preview still during a touch scroll and follows mouse hover', () => {
  const [first, second] = render(true);
  const point = (pointerType: string) => {
    act(() => {
      second.dispatchEvent(new PointerEvent('pointerover', { pointerType, bubbles: true }));
    });
  };
  point('touch');
  expect(preview().href).toBe(first.href);
  point('mouse');
  expect(preview().href).toBe(second.href);
});

it('cycles through every work preview without following a link or losing focus', () => {
  const rows = render(true);
  const back = host.querySelector<HTMLButtonElement>('button[aria-label="Previous preview"]')!;
  const next = host.querySelector<HTMLButtonElement>('button[aria-label="Next preview"]')!;
  expect(next).toBeTruthy();
  act(() => back.click());
  expect(preview().href).toBe(rows.at(-1)!.href);
  next.focus();
  for (const row of rows) {
    act(() => next.click());
    expect(preview().href).toBe(row.href);
    expect(preview().querySelector('img')).toBeNull();
    expect(preview().querySelector('[data-diagram]')?.getAttribute('data-diagram')).toBe(
      row.pathname.split('/')[2],
    );
    expect(document.activeElement).toBe(next);
  }
});

it('restores the chosen preview on a fresh Work render after returning from a case', () => {
  const saved = history.state;
  try {
    history.replaceState({ workIndexPlace: { row: 'cerberus', top: 96, preview: true } }, '');
    render(true);
    expect(preview().getAttribute('href')).toBe('/cases/cerberus/');
    expect(preview().getAttribute('data-work-preview')).toBe('cerberus');
  } finally {
    history.replaceState(saved, '');
  }
});

it('keeps the direct case link and an independent, reversible disclosure for touch', () => {
  render();
  const controls = host.querySelectorAll<HTMLButtonElement>('button[aria-expanded]');
  expect(controls).toHaveLength(10);
  const button = controls[0];
  const note = host.querySelector<HTMLElement>('#' + button.getAttribute('aria-controls'))!;
  expect(note.hidden).toBe(true);
  act(() => button.click());
  expect(button.getAttribute('aria-expanded')).toBe('true');
  expect(note.hidden).toBe(false);
  expect(note.querySelector('p')?.textContent).toContain('share-of-voice check');
  expect(note.querySelector('p')?.textContent).toBe(preview().querySelector('p')?.textContent);
  expect(note.querySelector('a')!.pathname).toBe('/cases/sponsorships/');
  act(() => controls[1].click());
  expect(note.hidden).toBe(true);
  act(() => controls[1].click());
  expect(controls[1].getAttribute('aria-expanded')).toBe('false');
});

it('leads with outcomes on the home page and keeps the work index organized by name', () => {
  const [first] = render();
  expect(first.querySelector('strong')?.textContent).toBe('Up to 35 newsletters');
  expect(first.querySelector('.experience-story > span')?.textContent).toBe('Sponsorships');
  const index = render(true).find((row) => row.href === first.href);
  expect(index?.querySelector('strong')?.textContent).toBe('Sponsorships');
});
