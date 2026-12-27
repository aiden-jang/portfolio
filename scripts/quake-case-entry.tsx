import { renderToStaticMarkup } from 'react-dom/server';
import { kamchatkaExample } from '../src/data/kamchatkaExample';
import { NextCase } from '../src/ui/creative/NextCase';
import { CasePageFrame } from '../src/ui/creative/CasePageFrame';
import { QuakeCaseOpening } from '../src/ui/creative/QuakeCaseOpening';
import { QuakeWalkthrough } from '../src/ui/creative/QuakeWalkthrough';
import { signalSections } from '../src/ui/creative/storyRoutes';

export function quakeCaseEntry() {
  const page = renderToStaticMarkup(
    <CasePageFrame id="meanwhile" backLabel="Projects" backHref="/#projects">
      <QuakeCaseOpening agency="USGS" />
      <QuakeWalkthrough />
      <NextCase id="meanwhile" href="/cases/request-batching/" />
      <footer className="creative-case-footer">
        <a href="/#projects">Projects</a>
        <a href="/">Portfolio home</a>
      </footer>
    </CasePageFrame>,
  );
  const emsc = kamchatkaExample.sources.find(({ name }) => name === 'EMSC')!;
  // Shared selections and the Work return link belong to the first frame, even on a slow bundle.
  return (
    page +
    `<script>
    (() => {
      const params = new URLSearchParams(location.search);
      const row = params.get('indexRow') || history.state?.workOrigin?.row;
      const back = document.querySelector('.creative-case-nav a');
      if (typeof row === 'string' && /^[\\w-]+$/.test(row)) {
        back.href = '/#projects/' + encodeURIComponent(row);
      } else {
        back.href = '/${signalSections.meanwhile}';
        back.lastChild.textContent = ' Portfolio';
      }
      if (params.get('agency') !== 'EMSC') return;
      const opening = document.querySelector('.quake-opening');
      opening.dataset.agency = 'EMSC';
      for (const mark of opening.querySelectorAll('button[data-agency]')) {
        mark.setAttribute('aria-pressed', String(mark.dataset.agency === 'EMSC'));
      }
      const record = opening.querySelector('.quake-opening-record');
      record.firstChild.textContent = 'EMSC report ';
      record.querySelector('code').textContent = ${JSON.stringify(emsc.reportId)};
    })();
  </script>`
  );
}
