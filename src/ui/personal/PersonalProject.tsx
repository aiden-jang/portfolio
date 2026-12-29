import '../arrow.css';
import { resumeHref } from '../../data/contact';
import { sendDinner } from '../dinnerVisit';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { copyText } from '../../browserSharing';
import { WORK_ITEMS, workId } from '../../data/workItems';
import { ControlIcon } from '../ControlIcon';
import { personalHref, playableHref, type PersonalId } from '../personalRoutes';
import {
  followRelatedStory,
  followWorkIndex,
  indexHref,
  plainClick,
  workOrigin,
} from '../workIndexNavigation';
import { PersonalDemo } from './PersonalDemo';
import { ProjectScreens } from './ProjectScreens';
import { projects } from './projects';
import './personal.css';
import './editions.css';

function ShareProject({ url }: { url: string }) {
  const [status, setStatus] = useState<'copied' | 'failed'>();
  const button = useRef<HTMLButtonElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const attempt = useRef(0);
  useEffect(() => {
    if (status === 'failed') input.current?.focus({ preventScroll: true });
  }, [status]);
  function dismiss() {
    attempt.current++;
    setStatus(undefined);
  }
  async function share() {
    if (status) return dismiss();
    button.current?.focus({ preventScroll: true });
    const request = ++attempt.current;
    const result = await copyText(url);
    if (request === attempt.current) setStatus(result);
  }
  return (
    <div
      className="pp-share"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) dismiss();
      }}
      onKeyDown={(event) => {
        if (event.key !== 'Escape') return;
        dismiss();
        button.current?.focus();
      }}
    >
      <button
        ref={button}
        type="button"
        aria-expanded={Boolean(status)}
        aria-controls="project-link"
        onClick={() => void share()}
      >
        <ControlIcon name="link" /> Share
      </button>
      <div hidden={!status} className="pp-bubble" id="project-link">
        <span role="status">{status === 'copied' ? 'Link copied' : 'Copy this link'}</span>
        <input
          ref={input}
          aria-label="Project link"
          readOnly
          value={url}
          onFocus={(event) => event.currentTarget.select()}
          onClick={(event) => event.currentTarget.select()}
        />
      </div>
    </div>
  );
}

function projectName(id: PersonalId) {
  return id === 'platform' ? 'Shared sign-in' : id;
}

export function PersonalProject({ id, initialUrl }: { id: PersonalId; initialUrl?: URL }) {
  const item = WORK_ITEMS.find((entry) => workId(entry) === id)!;
  const name = projectName(id);
  const story = projects[id];
  const back = !initialUrl && workOrigin() ? indexHref() : '/#projects/' + id;
  const url = new URL(personalHref(id), initialUrl ?? location.href).href;
  const links = [...(item.link ? [item.link] : []), ...(item.links ?? [])];
  return (
    <div
      className="personal-project"
      data-case={id}
      style={{ '--tone': story.tone } as CSSProperties}
    >
      <nav className="pp-nav" aria-label="Project navigation">
        <div className="pp-shell">
          <a className="pp-back" href={back} onClick={followWorkIndex}>
            <ControlIcon name="arrow" /> Projects
          </a>
          <strong>{name}</strong>
          <ShareProject key={id} url={url} />
        </div>
      </nav>
      <main className="pp-shell">
        <header className="pp-heading">
          <div>
            <div className="pp-context">
              {name} <i /> {story.category}
            </div>
            <h1 tabIndex={-1}>
              {story.headline[0]} <em>{story.headline[1]}</em>
            </h1>
          </div>
          <p>{story.intro}</p>
        </header>
        <PersonalDemo key={id} id={id} />
        <div className="pp-notes">
          {story.notes.map(([heading, text]) => (
            <section key={heading}>
              <h2>{heading}</h2>
              <p>{text}</p>
            </section>
          ))}
        </div>
        <details className="pp-details">
          <summary>Engineering details</summary>
          <p>{item.stack.join(' · ')}</p>
          {item.body.map((text) => (
            <p key={text}>{text}</p>
          ))}
        </details>
        <div className="pp-resources">
          <ProjectScreens key={id} id={id} name={name} />
          <div>
            {links.map(({ url: href, label }) => (
              <a
                key={href}
                href={href}
                target="_blank"
                rel="noopener"
                aria-describedby="external-link-hint"
              >
                {label} <i aria-hidden="true" data-arrow="out" />
              </a>
            ))}
          </div>
        </div>
        <footer className="pp-footer">
          <a className="pp-back" href={back} onClick={followWorkIndex}>
            <ControlIcon name="arrow" /> All projects
          </a>
          <a
            className="pp-play"
            href={playableHref(id) ?? personalHref('worth')}
            onClick={(event) => {
              if (plainClick(event) && history.state?.dinnerOrder) {
                sendDinner(event.currentTarget.pathname, history.state.dinnerOrder);
              }
              followRelatedStory(event);
            }}
          >
            {story.action} <ControlIcon name="arrow" />
          </a>
          <a href={resumeHref}>Résumé</a>
        </footer>
        <a className="pp-next" href={personalHref(story.next)} onClick={followRelatedStory}>
          <span>Next project</span>
          <strong>
            {projectName(story.next)} <ControlIcon name="arrow" />
          </strong>
        </a>
      </main>
    </div>
  );
}
