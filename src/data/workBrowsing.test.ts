import { describe, expect, it } from 'vitest';
import { caseStudyLane, isPortfolioProject, portfolioProjects } from './workBrowsing';
import { WORK_ITEMS, workId } from './workItems';

describe('case study browsing', () => {
  it('keeps every project in the same navigation order regardless of entry point', () => {
    for (const project of portfolioProjects) {
      expect(caseStudyLane(project).map(workId)).toEqual(portfolioProjects.map(workId));
    }
  });
  it('includes personal projects and open-source contributions, without employer work', () => {
    const worth = WORK_ITEMS.find((item) => item.mark === 'worth')!;
    const lane = caseStudyLane(worth);
    expect(lane).toContain(worth);
    expect(lane.some((item) => item.contribution)).toBe(true);
    expect(lane.every(isPortfolioProject)).toBe(true);
  });
  it('browses only employer work in Work index order', () => {
    const work = WORK_ITEMS.find((item) => !isPortfolioProject(item))!;
    const lane = caseStudyLane(work);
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
    const projects = portfolioProjects;
    expect(projects[0]?.shortName).toBe('meanwhile.');
    expect(projects.map(workId)).toEqual([
      'meanwhile',
      'iodine',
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
