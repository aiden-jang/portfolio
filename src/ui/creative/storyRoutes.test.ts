import { describe, expect, it } from 'vitest';
import {
  caseSlugs,
  evidenceHref,
  legacyCase,
  portfolioPath,
  storyAtLocation,
  storyIds,
} from './storyRoutes';

describe('engineering case URLs', () => {
  it('resolves each legacy engineering link to its own standalone case', () => {
    const engineering = storyIds.filter((id) => id !== 'iodine' && id !== 'everythingisfine');
    expect(new Set(engineering.map((id) => caseSlugs[id])).size).toBe(10);
    for (const id of engineering) {
      expect(legacyCase('#work/' + id)).toBe(id);
      const href = evidenceHref(id, undefined, '/portfolio/cases/iodine/');
      expect(href).toBe('/portfolio/cases/' + caseSlugs[id] + '/');
      for (const pathname of [href, href + 'index.html', href.slice(0, -1)]) {
        expect(storyAtLocation({ pathname, search: '?story=iodine' })).toBe(id);
        expect(portfolioPath(pathname)).toBe('/portfolio/');
      }
      expect(storyAtLocation({ pathname: '/', search: '?story=' + id })).toBe(id);
    }
  });

  it('keeps project links and unrecognized hashes out of engineering redirects', () => {
    for (const hash of [
      '#work/iodine',
      '#work/everythingisfine',
      '#work/mrrp',
      '#work/constructor',
      '#work/creative-mapping-v2/foo',
      '#sec-experience',
    ]) {
      expect(legacyCase(hash)).toBeUndefined();
    }
    expect(
      storyAtLocation({ pathname: '/cases/other/', search: '?story=toString' }),
    ).toBeUndefined();
  });

  it('keeps project demo state on cross-case URLs', () => {
    expect(evidenceHref('iodine', { edit: 'restored' }, '/cases/playwright/')).toBe(
      '/cases/iodine/?edit=restored',
    );
    expect(evidenceHref('everythingisfine', { agency: 'USGS' }, '/cases/native-ads/')).toBe(
      '/cases/meanwhile/?agency=USGS',
    );
  });
});
