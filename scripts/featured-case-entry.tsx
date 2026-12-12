import { quakeCaseEntry } from './quake-case-entry';
import { renderToStaticMarkup } from 'react-dom/server';
import { IodineCaseOpening } from '../src/ui/creative/CaseOpening';
import { stories } from '../src/ui/creative/caseStories';
import { StoryPage } from '../src/ui/creative/StoryPage';
import type { StoryId } from '../src/ui/creative/storyRoutes';

export function featuredCaseEntry(id: StoryId, url: string) {
  if (id === 'everythingisfine') return quakeCaseEntry();
  const page = renderToStaticMarkup(<StoryPage id={id} initialUrl={new URL(url)} />);
  const restored =
    id === 'iodine'
      ? renderToStaticMarkup(
          <template id="restored-edit">
            <IodineCaseOpening role={stories.iodine.role} restored />
          </template>,
        )
      : '';
  // The static document supports native links, disclosures and video until React attaches its controls.
  const entry = (page + restored)
    .replace(/<button\b(?![^>]*\sdisabled[\s=>])/g, '<button disabled')
    .replace(/<video\b/g, '<video controls')
    .replaceAll('class="screenshot-image is-loading" aria-busy="true"', 'class="screenshot-image"');
  return (
    entry +
    `<script>
    (() => {
      const params = new URLSearchParams(location.search);
      const row = params.get('indexRow') || history.state?.workOrigin?.row;
      if (typeof row === 'string' && /^[\\w-]+$/.test(row)) {
        const work = '/work/#row-' + encodeURIComponent(row);
        const back = document.querySelector('.creative-case-nav a');
        back.href = work;
        back.lastChild.textContent = ' Work index';
        const index = document.querySelector('.creative-case-footer a[href="/work/"]');
        if (index) index.href = work;
      }
      const restored = document.getElementById('restored-edit');
      if (restored && params.get('edit') === 'restored') {
        document.querySelector('.iodine-case-evidence').replaceWith(restored.content);
      }
      restored?.remove();
    })();
  </script>`
  );
}
