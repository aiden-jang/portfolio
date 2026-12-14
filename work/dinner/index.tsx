import { receiveDinner } from '../../src/ui/dinnerVisit';
import { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { personalHref } from '../../src/ui/personalRoutes';
import {
  acceptWorkOrigin,
  followRelatedStory,
  followWorkIndex,
  indexHref,
  plainClick,
  useWorkIndexReturn,
} from '../../src/ui/workIndexNavigation';
import { Guests, Icon } from './DinnerArt';
import { GuestCheck } from './GuestCheck';
import { MealPrint } from './MealPrint';
import { dishes, initialOrder, newOrder, saveOrder } from './order';
import { steps, useDinnerRoute } from './useDinnerRoute';
import '../base.css';
import './index.css';
import './controls.css';
import './meal-print.css';
import './guest-check.css';
import './layout.css';

export function DinnerExhibit() {
  const { app, stage, action, go } = useDinnerRoute();
  useWorkIndexReturn();
  const [order, setOrder] = useState(initialOrder);
  const [stamping, setStamping] = useState(false);
  const [announcement, announce] = useState('');
  const timer = useRef<number>();
  const picking = app === 'wherever';
  const splitting = app === 'owewell';
  const saving = app === 'worth';
  const { dish, share, favorite } = order;
  const { cost, venue, title } = dishes[dish];
  const other = dish === 'pizza' ? 'tacos' : 'pizza';
  const saved = saving && favorite;
  const moment = picking ? 'vote' : splitting ? 'bill' : saved ? 'favorite' : 'entry';

  useEffect(() => {
    const store = () => saveOrder(order);
    window.addEventListener('pagehide', store);
    return () => window.removeEventListener('pagehide', store);
  }, [order]);

  useEffect(() => {
    setStamping(false);
    return () => clearTimeout(timer.current);
  }, [app]);

  function swap() {
    setOrder(newOrder(other));
    announce('Neighborhood ' + dishes[other].venue + ', $' + dishes[other].cost + ' for two.');
  }

  function act(keyboard: boolean) {
    if (stamping) return;
    if (picking) {
      announce('You and Alex picked Neighborhood ' + venue + '. Dinner for two is $' + cost + '.');
      go('owewell', keyboard);
    } else if (splitting) {
      announce('Split recorded. You pay $' + share + '. Alex owes you $' + (cost - share) + '.');
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) go('worth', keyboard);
      else {
        setStamping(true);
        timer.current = window.setTimeout(() => go('worth', keyboard), 400);
      }
    } else {
      setOrder({ ...order, favorite: !favorite });
      announce(
        'Neighborhood ' + venue + (favorite ? ' removed from Favorites.' : ' added to Favorites.'),
      );
    }
  }

  function alternate(keyboard: boolean) {
    if (picking) return swap();
    if (saving) setOrder(newOrder());
    announce('');
    go('wherever', keyboard);
  }

  return (
    <main
      className="meal-story"
      data-moment={moment}
      aria-label="Dinner with wherever, owewell, and worth"
    >
      {steps.map((step) => (
        <span
          key={step.app}
          aria-hidden="true"
          className="meal-anchor"
          id={'project-' + step.app}
        />
      ))}
      <div ref={stage} className="meal-stage" data-phase={app} data-saved={saved || undefined}>
        <div className="cloth" />
        <div className="light" />
        <div className="shadow" />
        <div className="grain" />
        <header className="masthead">
          <div className="brand-links">
            <a
              className="back-link"
              href={indexHref()}
              onClick={followWorkIndex}
              aria-label="← Work index"
              title="Work index"
            >
              <Icon name="back" />
            </a>
            <a
              className="brand"
              href={'https://' + app + '.aidenjang.com'}
              target="_blank"
              rel="noopener"
              aria-label={'Open app: ' + app}
              aria-describedby="external-link-hint"
            >
              {app}
              <Icon name="external" />
            </a>
          </div>
          <div className="meal-progress" role="group" aria-label="Dinner progress">
            {steps.map(({ app: target, icon, name }, i) => (
              <button
                key={target}
                type="button"
                onClick={() => go(target)}
                aria-current={app === target ? 'step' : undefined}
              >
                <Icon name={(i === 0 && !picking) || (i === 1 && saving) ? 'tick' : icon} />
                {name}
              </button>
            ))}
          </div>
          <div className="links">
            <a
              className="notes"
              href={personalHref(app)}
              aria-label={'Project notes for ' + app}
              data-work-row="dinner"
              onClick={(e) => {
                if (plainClick(e)) saveOrder(order, e.currentTarget);
                followRelatedStory(e);
              }}
            >
              Project notes <Icon name="arrow" />
            </a>
            <a className="contact" href="/#sec-contact" aria-label="Contact" title="Contact">
              <Icon name="mail" />
            </a>
          </div>
        </header>
        <div className="course">
          <div className="context">
            <Guests />
            <span>
              {splitting ? 'You paid for dinner' : saved ? 'Saved in Places' : 'Dinner with Alex'}
            </span>
          </div>
          <h1 key={moment + dish}>
            {picking ? title : splitting ? 'Split' : saved ? 'A new' : 'Worth'}{' '}
            <em>
              {picking ? (
                'tonight?'
              ) : splitting ? (
                'the bill.'
              ) : saved ? (
                'favorite.'
              ) : (
                <>
                  saving<span>?</span>
                </>
              )}
            </em>
          </h1>
          <div className="centerpiece">
            <div className="pile">
              {saving && <div className="book" />}
              {picking && (
                <div className="print backprint" aria-hidden="true">
                  <img src={dishes[other].src} alt="" />
                </div>
              )}
              <MealPrint key={dish} app={app} order={order} swap={swap} />
              {splitting && (
                <GuestCheck
                  order={order}
                  stamped={stamping}
                  change={(share) => setOrder({ ...order, share })}
                />
              )}
            </div>
          </div>
          <div className="actions">
            <button
              ref={action}
              type="button"
              className="primary"
              onClick={(e) => act(e.detail === 0)}
              aria-pressed={saving ? favorite : undefined}
              aria-disabled={stamping || undefined}
              aria-label={
                picking ? 'Pick this place: Neighborhood ' + venue : saving ? 'Favorite' : undefined
              }
            >
              {picking ? (
                <>
                  Pick this place
                  <Icon name="arrow" />
                </>
              ) : splitting ? (
                <>
                  Split ${cost}
                  <Icon name="split" />
                </>
              ) : (
                <>
                  <Icon name={saved ? 'tick' : 'heart'} />
                  {saved ? 'Saved' : 'Favorite'}
                </>
              )}
            </button>
            <button
              type="button"
              className="secondary"
              onClick={(e) => alternate(e.detail === 0)}
              disabled={stamping}
            >
              <Icon name={splitting ? 'back' : 'arrows'} />
              {picking ? 'Try ' + other : splitting ? 'Change pick' : 'Start over'}
            </button>
          </div>
          <div className="sr-only" role="status">
            {announcement}
          </div>
        </div>
      </div>
    </main>
  );
}

acceptWorkOrigin();
receiveDinner();
createRoot(document.getElementById('work-root')!).render(
  <>
    <span className="sr-only" id="external-link-hint">
      Opens in a new tab
    </span>
    <DinnerExhibit />
  </>,
);
