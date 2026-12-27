import { quakeCaseEntry } from './quake-case-entry';
import { renderToStaticMarkup } from 'react-dom/server';
import { IodineCaseOpening } from '../src/ui/creative/CaseOpening';
import { stories } from '../src/ui/creative/caseStories';
import { StoryPage } from '../src/ui/creative/StoryPage';
import { PersonalProject } from '../src/ui/personal/PersonalProject';
import { isPersonalId } from '../src/ui/personalRoutes';
import type { CaseId } from './case-metadata';

function staticControls(page: string) {
  return page.replace(/<button\b(?![^>]*\sdisabled[\s=>])/g, '<button disabled');
}

export function featuredCaseEntry(id: CaseId, url: string) {
  if (isPersonalId(id)) {
    return staticControls(
      renderToStaticMarkup(<PersonalProject id={id} initialUrl={new URL(url)} />),
    );
  }
  if (id === 'meanwhile') return quakeCaseEntry();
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
  const entry = staticControls(page + restored)
    .replace(/<video\b/g, '<video controls')
    .replaceAll('class="screenshot-image is-loading" aria-busy="true"', 'class="screenshot-image"');
  return (
    entry +
    `<script>
    (() => {
      const params = new URLSearchParams(location.search);
      const row = params.get('indexRow') || history.state?.workOrigin?.row;
      if (typeof row === 'string' && /^[\\w-]+$/.test(row)) {
        const engineering = !/^(?:meanwhile|iodine)$/.test(row);
        const work = (engineering ? '/#engineering/' : '/#projects/') + encodeURIComponent(row);
        const back = document.querySelector('.creative-case-nav a');
        back.href = work;
        back.lastChild.textContent = engineering ? ' Engineering' : ' Projects';
        const index = document.querySelector('.creative-case-footer a[href="/#projects"],.creative-case-footer a[href="/#engineering"]');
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
