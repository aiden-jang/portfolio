import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  followRelatedStory,
  followWorkIndex,
  indexHref,
  nextWorkState,
  workOrigin,
} from '../workIndexNavigation';
import { Icon } from '../showcase/playable/StudioIcon';
import { Garden } from './Garden';
import { Desk } from './Desk';
import { Room } from './Room';
import { Postcard } from './Postcard';
import { keepDraft, openDraft, type StudioDraft } from './draft';
import './studio.css';
import './garden.css';
import './desk.css';
import './room.css';
import './postcard.css';

const scenes = [
  { name: 'Garden', hash: '#project-bloomnote', project: 'bloomnote', page: Garden },
  { name: 'Desk', hash: '#project-iguess', project: 'iguess', page: Desk },
  { name: 'Room', hash: '#project-mrrp', project: 'mrrp', page: Room },
  { name: 'Postcard', hash: '#postcard', project: '', page: Postcard },
];
function currentIndex() {
  return Math.max(
    0,
    scenes.findIndex(({ hash }) => location.hash === hash),
  );
}

export function Studio() {
  const [index, setIndex] = useState(currentIndex);
  const [draft, setDraft] = useState(openDraft);
  const previous = useRef(index);
  const { name, project, page: Page } = scenes[index];
  const returnURL = workOrigin() ? indexHref() : '/work/#row-' + (project || 'mrrp');

  useEffect(() => keepDraft(draft), [draft]);
  useEffect(() => {
    const restore = () => setIndex(currentIndex());
    window.addEventListener('popstate', restore);
    window.addEventListener('hashchange', restore);
    return () => {
      window.removeEventListener('popstate', restore);
      window.removeEventListener('hashchange', restore);
    };
  }, []);
  useLayoutEffect(() => {
    document.title = name + ' · Creative studio · Aiden Jang';
    if (previous.current === index) return;
    previous.current = index;
    const heading = document.querySelector('h1');
    if (heading) {
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [name, index]);

  function visit(i: number) {
    if (index === i) return;
    history.pushState(nextWorkState(), '', scenes[i].hash);
    setIndex(i);
  }

  function change(patch: Partial<StudioDraft>) {
    setDraft((current) => ({ ...current, ...patch }));
  }
  return (
    <div className={'studio ' + name.toLowerCase() + '-page'}>
      <header>
        <a href={returnURL} onClick={followWorkIndex} aria-label="Back to projects">
          <b>AJ</b>
          <span>Studio</span>
        </a>
        <nav aria-label="Studio scenes">
          {scenes.map((s, i) => (
            <button
              key={s.hash}
              aria-current={i === index ? 'step' : undefined}
              onClick={() => visit(i)}
            >
              <span>0{i + 1}</span>
              {s.name}
            </button>
          ))}
        </nav>
        {project ? (
          <a href={'/cases/' + project + '/'} onClick={followRelatedStory}>
            Project notes <Icon name="external" />
          </a>
        ) : (
          <button onClick={() => visit(0)}>
            <Icon name="back" /> Back to garden
          </button>
        )}
      </header>
      <Page
        draft={draft}
        change={change}
        next={() => visit((index + 1) % scenes.length)}
        edit={() => visit(1)}
      />
    </div>
  );
}
