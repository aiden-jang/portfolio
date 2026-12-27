import { useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { ControlIcon } from '../../src/ui/ControlIcon';
import { followWorkRow } from '../../src/ui/workIndexNavigation';
import { coverIndex, covers, type Cover } from './coverData';
import { CoverThumbnail, ProjectArt } from './ProjectArt';
import './covers.css';
import './scenes.css';

function initialIndex() {
  const requested = coverIndex(location.hash);
  if (requested >= 0) return requested;
  return Math.max(0, coverIndex(history.state?.workIndexPlace?.row ?? ''));
}

function Stage({ project }: { project: Cover }) {
  const { id, title, theme, action, demo, reader } = project;
  const [active, setActive] = useState(false);
  const [choice, setChoice] = useState(1);
  const stage = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const host = stage.current;
    if (!host || typeof IntersectionObserver === 'undefined') return;
    let visible = false;
    function update() {
      host?.toggleAttribute('data-paused', !visible || document.hidden);
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    });
    update();
    observer.observe(host);
    document.addEventListener('visibilitychange', update);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', update);
    };
  }, []);
  function play(option?: number) {
    if (id === 'wherever') {
      setChoice(option ?? 1 - choice);
      setActive(true);
      return;
    }
    if (id === 'bloomnote') setChoice(option ?? (active ? (choice + 1) % 3 : choice));
    setActive(!active);
  }
  return (
    <section
      ref={stage}
      className="cover-stage"
      id="cover-stage"
      data-id={id}
      style={{ '--accent': theme.color } as CSSProperties}
      aria-label="Project preview"
      aria-live="polite"
      onKeyDown={(event) => {
        if (event.key === 'Escape' && active) {
          event.preventDefault();
          setActive(false);
        }
      }}
    >
      <div
        className="cover-art"
        onClick={(event) => {
          if (!(event.target as Element).closest('a,button')) play();
        }}
      >
        <div className={active ? 'scene open' : 'scene'} data-scene={id}>
          <ProjectArt id={id} active={active} choice={choice} choose={play} />
        </div>
        <h4>{title}</h4>
        {demo && action && (
          <a
            className="cover-demo"
            href={demo}
            data-work-row={'demo-' + id}
            onClick={followWorkRow}
            aria-label={action + ' — ' + title}
          >
            <ControlIcon name="play" />
            {action}
          </a>
        )}
      </div>
      <div className="cover-actions">
        <button type="button" className="cover-play" onClick={() => play()}>
          <svg
            viewBox="0 0 24 24"
            stroke="currentColor"
            fill="none"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d={active ? 'M4 8h10a6 6 0 1 1 0 12h-2M9 3 4 8l5 5' : theme.icon} />
          </svg>
          {active ? theme.undo : theme.action}
        </button>
        <a
          href={reader}
          data-work-row={'cover-' + id}
          onClick={followWorkRow}
          aria-label={'Project notes for ' + title}
          className="cover-read"
        >
          Project notes <ControlIcon name="arrow" />
        </a>
      </div>
    </section>
  );
}

export function ProjectCovers() {
  const [selected, setSelected] = useState(initialIndex);
  const section = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    function followAnchor() {
      const index = coverIndex(location.hash);
      if (index < 0) return;
      setSelected(index);
      if (location.hash.startsWith('#projects/') && !history.state?.workIndexPlace)
        section.current?.scrollIntoView({ behavior: 'instant' });
    }
    followAnchor();
    window.addEventListener('hashchange', followAnchor);
    return () => window.removeEventListener('hashchange', followAnchor);
  }, []);
  function choose(index: number, focus = false) {
    const next = (index + covers.length) % covers.length;
    setSelected(next);
    const id = covers[next].id;
    history.replaceState({ ...history.state, workIndexPlace: undefined }, '', '#projects/' + id);
    const host = section.current;
    if (!host) return;
    const stage = host.querySelector('.cover-art')!;
    if (
      stage.getBoundingClientRect().top < 64 ||
      stage.getBoundingClientRect().bottom > innerHeight
    )
      host.scrollIntoView?.({ block: 'start' });
    if (focus) host.querySelector<HTMLButtonElement>('[data-work-row="' + id + '"]')?.focus();
  }
  function navigate(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const offset = {
      ArrowDown: 1,
      ArrowRight: 1,
      ArrowUp: -1,
      ArrowLeft: -1,
      Home: -index,
      End: covers.length - 1 - index,
    }[event.key];
    if (offset === undefined) return;
    event.preventDefault();
    choose(index + offset, true);
  }
  const project = covers[selected];
  return (
    <section className="work-covers" aria-labelledby="covers-heading" ref={section}>
      <header>
        <h3 id="covers-heading">More projects</h3>
        <nav aria-label="Browse projects">
          <span className="cover-count">
            <b>{String(selected + 1).padStart(2, '0')}</b> /{' '}
            {String(covers.length).padStart(2, '0')}
          </span>
          <button type="button" aria-label="Previous project" onClick={() => choose(selected - 1)}>
            <ControlIcon name="arrow" />
          </button>
          <button type="button" aria-label="Next project" onClick={() => choose(selected + 1)}>
            <ControlIcon name="arrow" />
          </button>
        </nav>
      </header>
      <div className="cover-gallery">
        <Stage key={project.id} project={project} />
        <section className="cover-list" aria-label="Choose a project">
          {covers.map(({ id, title, description, theme, external, externalLabel }, index) => (
            <article
              key={id}
              className={'index-project index-project-' + id}
              style={{ '--row': theme.color } as CSSProperties}
            >
              <button
                type="button"
                className="index-project-name"
                data-work-row={id}
                aria-label={'Preview ' + title}
                aria-controls="cover-stage"
                aria-pressed={selected === index}
                onClick={() => choose(index)}
                onKeyDown={(event) => navigate(event, index)}
              >
                <span className="index-project-cover thumb" aria-hidden="true">
                  <CoverThumbnail id={id} />
                </span>
                <span>
                  <b>{title}</b>
                  <small>{description}</small>
                </span>
                <span className="active" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                </span>
              </button>
              <a
                className="cover-external"
                href={external}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={externalLabel + ' — ' + title}
                aria-describedby="external-link-hint"
                title={externalLabel}
              >
                <ControlIcon name="arrow" />
              </a>
            </article>
          ))}
        </section>
      </div>
    </section>
  );
}
