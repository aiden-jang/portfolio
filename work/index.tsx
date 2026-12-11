import { useLayoutEffect } from 'react';
import { DinnerTable } from '../src/ui/showcase/DinnerTable';
import { createRoot } from 'react-dom/client';
import { workId } from '../src/data/workItems';
import { ResumeButton } from '../src/ui/ResumeButton';
import { ControlIcon } from '../src/ui/ControlIcon';
import { AboutReel } from '../src/ui/sections/AboutReel';
import { ExperienceHistory } from '../src/ui/sections/Experience';
import {
  acceptWorkOrigin,
  followWorkIndex,
  followWorkRow,
  indexHref,
  openWorkRow,
  useWorkIndexReturn,
} from '../src/ui/workIndexNavigation';
import './index.css';
import './exhibition.css';

const entries = [
  [
    'everythingisfine',
    'meanwhile.',
    'An atlas of natural events',
    'meanwhile-work-cover.webp',
    'Explore globe',
  ],
  [
    'iodine',
    'Iodine',
    'I built edit recovery for this open-source IDE.',
    'iodine-work-cover.webp',
    'Undo an edit',
  ],
  [
    'bloomnote',
    'bloomnote',
    'A note grown into a garden',
    'bloomnote-gerbera-cover.webp',
    'Plant a flower',
  ],
  ['iguess', 'iguess', 'A drawing game with a live guess', 'iguess.jpg', 'Start drawing'],
  ['mrrp', 'mrrp', 'A little room for Bean', 'scenes/mrrp-room-art-desktop.webp', 'Visit Bean'],
  ['wherever', 'wherever', 'Dinner for two', 'scenes/wherever-pizza.jpg', 'Choose dinner'],
  ['owewell', 'owewell', 'A shared dinner bill', 'owewell-share-cover.webp', 'Split the bill'],
  ['worth', 'worth', 'Meals worth keeping', 'worth-favorite-cover.webp', 'Save a favorite'],
  ['platform', 'Shared sign-in', 'One account for the apps', 'platform-launcher-cover.webp'],
];
const featured: Record<string, { caseStudy: string; width: number; height: number } | undefined> = {
  everythingisfine: { caseStudy: '/cases/meanwhile/', width: 1410, height: 600 },
  iodine: { caseStudy: '/cases/iodine/', width: 1200, height: 510 },
};

function demoHref(id: string) {
  if (['wherever', 'owewell', 'worth'].includes(id)) return '/work/dinner/#project-' + id;
  if (id === 'platform') return undefined;
  return '/#project-' + id;
}
function DinnerExhibit() {
  useWorkIndexReturn();
  useLayoutEffect(() => {
    acceptWorkOrigin();
    if (
      history.state?.workIndexPlace?.row === 'dinner' &&
      Number.isFinite(history.state.dinnerScroll)
    ) {
      window.scrollTo({ top: history.state.dinnerScroll, behavior: 'instant' });
      return;
    }
    if (location.hash === '#project-owewell' || location.hash === '#project-worth') {
      document
        .getElementById(location.hash.slice(1))
        ?.scrollIntoView({ block: 'start', behavior: 'instant' });
    }
  }, []);
  function read(id: string, trigger: HTMLElement) {
    history.replaceState({ ...history.state, dinnerScroll: scrollY }, '');
    openWorkRow(trigger, '/#work/' + id);
  }
  return (
    <main className="index-dinner-story">
      <nav className="dinner-return" aria-label="Portfolio">
        <a href={indexHref()} onClick={followWorkIndex}>
          ← Work index
        </a>
        <a href="/#sec-contact">Contact</a>
      </nav>
      <DinnerTable
        rememberVisit
        dinner="https://wherever.aidenjang.com"
        bill="https://owewell.aidenjang.com"
        worth="https://worth.aidenjang.com"
        onReadDinner={(el) => read('wherever', el)}
        onReadBill={(el) => read('owewell', el)}
        onReadWorth={(el) => read('worth', el)}
      />
    </main>
  );
}

export function WorkIndex() {
  useWorkIndexReturn();
  useLayoutEffect(() => {
    const target = location.hash.slice(1);
    if (!['projects-heading', 'experience', 'about'].includes(target)) return;
    const navigation = performance.getEntriesByType('navigation')[0] as
      PerformanceNavigationTiming | undefined;
    if (navigation?.type === 'back_forward') return;
    document.getElementById(target)?.scrollIntoView({ behavior: 'instant' });
  }, []);
  return (
    <div className="index-page">
      <header className="index-nav">
        <a href="/" aria-label="AJ / portfolio — Aiden Jang’s home">
          AJ<span className="index-home-label">&nbsp;/ portfolio</span>
        </a>
        <nav aria-label="Portfolio">
          <a href="#experience">Experience</a>
          <a href="#projects-heading">Projects</a>
          <a href="/?garage=studio">Garage</a>
          <a href="/#sec-contact">Contact</a>
        </nav>
      </header>
      <main>
        <header className="index-masthead">
          <h1>Work index</h1>
        </header>
        <section
          className="index-history"
          id="experience"
          aria-labelledby="experience-history-title"
        >
          <div className="index-history-header">
            <h2 id="experience-history-title">Experience</h2>
            <ResumeButton />
          </div>
          <a
            className="experience-outcome"
            href="/cases/request-batching/"
            data-work-row="request-batching"
            onClick={followWorkRow}
          >
            <span className="experience-figure">
              <strong>120 → 1</strong>
              <span>API requests</span>
            </span>
            <span className="experience-story">
              <strong>Ad Slot Details</strong>
              <span>One batched request cut load time from about 60 seconds to 2.</span>
            </span>
            <ControlIcon name="arrow" className="experience-arrow" />
          </a>
          <ExperienceHistory onOpen={(item, row) => openWorkRow(row, '/#work/' + workId(item))} />
        </section>
        <section className="index-projects" aria-labelledby="projects-heading">
          <h2 id="projects-heading" tabIndex={-1}>
            Projects
          </h2>
          <div className="index-catalog">
            {entries.map(([id, title, description, image, action]) => {
              const demo = demoHref(id);
              const feature = featured[id];
              const reader = feature?.caseStudy ?? '/#work/' + id;
              const label = feature ? 'Case study' : 'Project notes';
              const coverDemo = feature ? undefined : demo;
              const asset = '/projects/' + image;
              return (
                <article
                  className={'index-project index-project-' + id}
                  data-featured={feature ? true : undefined}
                  key={id}
                >
                  <a
                    className="index-project-cover"
                    href={coverDemo ?? reader}
                    onClick={followWorkRow}
                    data-work-row={'cover-' + id}
                    tabIndex={-1}
                    aria-label={
                      coverDemo && action ? title + ' — ' + action : label + ' for ' + title
                    }
                  >
                    <picture>
                      {id === 'iguess' && (
                        <source
                          media="(max-width: 640px)"
                          srcSet="/projects/iguess-turnstile.webp"
                        />
                      )}
                      <img
                        src={asset}
                        alt=""
                        loading="lazy"
                        width={feature?.width ?? 180}
                        height={feature?.height ?? 126}
                      />
                    </picture>
                  </a>
                  <div className="index-project-copy">
                    <a
                      className="index-project-name"
                      href={reader}
                      data-work-row={id}
                      onClick={followWorkRow}
                      aria-label={title + ' — ' + label}
                    >
                      <h3>
                        {title}
                        {feature && (
                          <span className="index-case-cue" aria-hidden="true">
                            {label} →
                          </span>
                        )}
                      </h3>
                      <p>{description}</p>
                    </a>
                    {demo && action && (
                      <a
                        className="index-project-action"
                        href={demo}
                        data-work-row={'demo-' + id}
                        onClick={followWorkRow}
                        aria-label={action + ' — ' + title}
                      >
                        {action} <span aria-hidden="true">→</span>
                      </a>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
        <section className="index-about" id="about">
          <div>
            <h2>About</h2>
            <p>
              Aiden Jang
              <br />
              Software engineer in New York.
            </p>
          </div>
          <AboutReel />
        </section>
      </main>
      <footer>
        <a href="/">Back to the Corvette →</a>
        <a href="mailto:me@aidenjang.com">me@aidenjang.com</a>
      </footer>
    </div>
  );
}
const isDinner =
  /^\/work\/dinner(?:\/index\.html|\/)?$/.test(location.pathname) ||
  new URLSearchParams(location.search).get('story') === 'dinner';
createRoot(document.getElementById('work-root')!).render(
  isDinner ? <DinnerExhibit /> : <WorkIndex />,
);
