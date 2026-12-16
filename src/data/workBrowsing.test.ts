import { describe, expect, it } from 'vitest';
import {
  caseStudyLane,
  FEATURED_PROJECTS,
  isPortfolioProject,
  visibleProjects,
} from './workBrowsing';
import { WORK_ITEMS, workId } from './workItems';

describe('case study browsing', () => {
  it('keeps a filtered case study in the visible project lane', () => {
    const lane = visibleProjects('ai');
    expect(caseStudyLane(lane[0], 'ai')).toEqual(lane);
    expect(lane.map((item) => item.shortName)).toEqual(['iodine', 'bloomnote', 'iguess']);
  });
  it('lets a direct link outside the filter browse all projects', () => {
    const worth = WORK_ITEMS.find((item) => item.mark === 'worth')!;
    expect(caseStudyLane(worth, 'ai')).toEqual(visibleProjects('all'));
  });
  it('browses only employer work, in Work index order, even with a project filter', () => {
    const work = WORK_ITEMS.find((item) => !isPortfolioProject(item))!;
    const lane = caseStudyLane(work, 'ai');
    expect(lane).toContain(work);
    expect(lane.every((item) => !isPortfolioProject(item))).toBe(true);
    expect(lane.some((item) => item.contribution)).toBe(false);
    expect(lane.map(workId)).toEqual([
      'ad-slot-details-120-1-api-call',
      'sponsorships-audience-extension-blackout-periods',
      'sales-pricing',
      'liveslides',
      'cerberus',
      'monolith-django-rest-react-rewrite',
      'publisher-account-migrations',
      'agentic-ai-playwright-framework',
      'creative-mapping-v2',
      'google-ad-manager-native-integration',
    ]);
  });
  it('browses project notes in Work index order and preserves the featured case study link', () => {
    expect(FEATURED_PROJECTS).toEqual(['everythingisfine', 'iodine']);
    const projects = visibleProjects('all');
    expect(projects[0]?.shortName).toBe('meanwhile.');
    expect(projects.map(workId)).toEqual([
      ...FEATURED_PROJECTS,
      'bloomnote',
      'iguess',
      'mrrp',
      'wherever',
      'owewell',
      'worth',
      'platform',
    ]);
  });
});
