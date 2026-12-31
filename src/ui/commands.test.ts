import { describe, expect, it, vi } from 'vitest';
import { CARS, GARAGE_INDICES, SECTION_IDS, SECTION_LABELS } from '../config';
import { useAppStore } from '../store';
import { projectDestinations } from '../data/projectDestinations';
import { contactEmail, resumeHref } from '../data/contact';
import { buildCommands, matchCommands } from './commands';

const build = () => buildCommands({ onSection: vi.fn(), setNotice: vi.fn() });

describe('buildCommands', () => {
  it('offers every section and every curated car', () => {
    const commands = build();
    for (const id of SECTION_IDS) {
      expect(
        commands.some((c) => c.id === id),
        `no command for ${id}`,
      ).toBe(true);
    }
    for (const [position, index] of GARAGE_INDICES.entries()) {
      const car = CARS[index];
      const command = commands.find((c) => c.id === `car-${index}`);
      expect(command, `no command for ${car.name}`).toBeDefined();
      expect(command!.label).toContain(car.name);
      expect(command!.hint).toBe(position < 9 ? String(position + 1) : 'select');
    }
  });

  it('gives every command a unique id, so the list cannot collide on keys', () => {
    const ids = build().map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('gives every command the label, hint and keywords the menu renders', () => {
    for (const command of build()) {
      expect(command.label, `${command.id} has no label`).toBeTruthy();
      expect(command.hint, `${command.id} has no hint`).toBeTruthy();
      expect(command.keywords, `${command.id} has no keywords`).toBeTruthy();
      expect(typeof command.run, `${command.id} has no action`).toBe('function');
    }
  });

  it('routes a section command to onSection with its own id', () => {
    const onSection = vi.fn();
    const commands = buildCommands({ onSection, setNotice: vi.fn() });
    commands.find((c) => c.id === 'sec-about')!.run();
    expect(onSection).toHaveBeenCalledWith('sec-about');
  });

  it('keeps the share command open, since it reports back into the menu', () => {
    const share = build().find((c) => c.id === 'share-garage');
    expect(share!.closeOnRun).toBe(false);
  });

  it('names every section it offers', () => {
    for (const id of SECTION_IDS) expect(SECTION_LABELS[id]).toBeTruthy();
  });
});

describe('matchCommands', () => {
  it('returns everything for an empty or whitespace query', () => {
    const commands = build();
    expect(matchCommands(commands, '')).toHaveLength(commands.length);
    expect(matchCommands(commands, '   ')).toHaveLength(commands.length);
  });

  it('matches on keywords the label never shows', () => {
    const hits = matchCommands(build(), 'shuffle');
    expect(hits.map((c) => c.id)).toEqual(['surprise']);
  });

  it('ignores case and surrounding space', () => {
    expect(matchCommands(build(), '  SuRpRiSe ME ').map((c) => c.id)).toEqual(['surprise']);
  });

  it('puts exact command names ahead of keyword matches without discarding related results', () => {
    const before = useAppStore.getState();
    try {
      useAppStore.setState({ sectionIndex: 0, sceneUnavailable: false, isCarLoading: false });
      const commands = build();
      expect(matchCommands(commands, '  LINEUP  ').map((item) => item.label)).toEqual([
        'Lineup',
        'Explore Studio',
      ]);
      expect(matchCommands(commands, 'photo mode')[0].id).toBe('photo-mode');
      expect(matchCommands(commands, '')[0].id).toBe('garage-studio');
    } finally {
      useAppStore.setState(before);
    }
  });

  it('finds nothing for a query that matches nothing', () => {
    expect(matchCommands(build(), 'zzzznope')).toEqual([]);
  });
});

it('offers recovery and hides unavailable car controls when the scene fails', () => {
  const commands = buildCommands({
    onSection: vi.fn(),
    setNotice: vi.fn(),
    sceneUnavailable: true,
  });
  const ids = commands.map((command) => command.id);
  expect(ids).toContain('retry-scene');
  expect(ids).not.toContain('repaint');
  expect(ids).not.toContain('garage-studio');
  expect(ids.some((id) => id.startsWith('car-'))).toBe(false);
});

it('omits repainting commands for fixed liveries and restores them for other cars', () => {
  const state = useAppStore.getState();
  state.setCarIndex(CARS.findIndex((car) => car.file === 'porsche-917k-lm-red.glb'));
  expect(build().some(({ id }) => id === 'repaint')).toBe(false);
  state.setCarIndex(0);
  expect(build().some(({ id }) => id === 'repaint')).toBe(true);
});

it('prioritizes the garage in the showroom and portfolio actions when reading', () => {
  const before = useAppStore.getState();
  try {
    useAppStore.setState({ sectionIndex: 0, sceneUnavailable: false, isCarLoading: false });
    expect(build()[0].id).toBe('garage-studio');
    useAppStore.setState({ sectionIndex: 2 });
    const list = build();
    expect(list.slice(0, 4).map(({ label }) => label)).toEqual([
      'All projects',
      'Experience',
      'Résumé',
      'Copy email',
    ]);
    expect(list.filter(({ group }) => group === 'Projects').map(({ label }) => label)).toEqual(
      projectDestinations.map(({ title }) => title),
    );
    expect(list.some(({ id }) => id === 'share-garage')).toBe(true);
  } finally {
    useAppStore.setState(before);
  }
});

it('finds each project, its available demo and the correct external destination without 3D', () => {
  const open = vi.fn();
  vi.stubGlobal('window', { open });
  try {
    const list = buildCommands({ onSection: vi.fn(), setNotice: vi.fn(), sceneUnavailable: true });
    for (const project of projectDestinations) {
      const results = matchCommands(list, project.title).filter((c) => c.group === 'Projects');
      expect(results.map((c) => c.label)).toEqual([
        project.title,
        ...(project.action ? [project.action] : []),
        project.externalLabel === 'Open app' ? 'Open ' + project.title : project.externalLabel,
      ]);
      results.at(-1)!.run();
      expect(open).toHaveBeenLastCalledWith(project.external, '_blank', 'noopener,noreferrer');
    }
    expect(matchCommands(list, 'bloomnote notes').map((c) => c.label)).toEqual(['bloomnote']);
    expect(matchCommands(list, 'demo bloomnote').map((c) => c.label)).toEqual(['Plant a flower']);
    expect(matchCommands(list, 'iodine commits').map((c) => c.label)).toEqual(['View commits']);
  } finally {
    vi.unstubAllGlobals();
  }
});

it('opens the résumé and reports email copy success or a usable fallback', async () => {
  const open = vi.fn();
  const writeText = vi
    .fn()
    .mockResolvedValueOnce(undefined)
    .mockRejectedValueOnce(new Error('Denied'));
  const setNotice = vi.fn();
  vi.stubGlobal('window', { open });
  vi.stubGlobal('navigator', { clipboard: { writeText } });
  try {
    const list = buildCommands({ onSection: vi.fn(), setNotice });
    matchCommands(list, 'resume')[0].run();
    expect(open).toHaveBeenCalledWith(resumeHref, '_blank', 'noopener,noreferrer');
    const copy = matchCommands(list, 'email')[0];
    expect(copy.closeOnRun).toBe(false);
    await copy.run();
    expect(writeText).toHaveBeenCalledWith(contactEmail);
    expect(setNotice).toHaveBeenLastCalledWith('Email address copied.');
    await copy.run();
    expect(setNotice).toHaveBeenLastCalledWith(expect.stringContaining(contactEmail));
  } finally {
    vi.unstubAllGlobals();
  }
});

it('finds professional cases by stack, area and case name without the 3D scene', () => {
  const commands = buildCommands({
    onSection: vi.fn(),
    setNotice: vi.fn(),
    sceneUnavailable: true,
  });
  const stories = (term: string) =>
    matchCommands(commands, term).filter((c) => c.group === 'Engineering work');
  expect(stories('Django')).toHaveLength(5);
  expect(stories('React Django').map((c) => c.label)).toContain('Sales Pricing');
  expect(stories('performance')[0].label).toBe('Ad Slot Details');
  expect(stories('publisher migrations')[0].label).toBe('Publisher migrations');
  expect(stories('SQL').map((c) => c.label)).toContain('Publisher migrations');
  expect(stories('LiveClicker')[0].description).toContain('Django');
  expect(stories('')).toHaveLength(10);
});
