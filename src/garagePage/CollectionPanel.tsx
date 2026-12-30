import { useLayoutEffect, useRef, type KeyboardEvent } from 'react';
import { CARS } from '../cars';
import { ControlIcon } from '../ui/ControlIcon';
import { useMatchedSwap } from '../garageStudio/matchedSwap';
import { collection, displayNames, modelName, showPanel, type Panel } from './collection';
import { PaintSamples } from './GaragePaint';
import { useStudioPreset } from '../garageStudy/useStudioPreset';
import { cancelCarHint, carIntent } from './warmCars';
import './collection.css';
import './credits.css';

function Credits({ id }: { id: number }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const cars = collection.includes(id) ? collection : [id, ...collection];
  return (
    <>
      <button
        type="button"
        className="collection-credits"
        aria-haspopup="dialog"
        onClick={() => dialog.current?.showModal()}
      >
        Credits
        <svg
          width="13"
          height="13"
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          aria-hidden="true"
        >
          <path d="M3 17L17 3M4 3H17V16" />
        </svg>
      </button>
      <dialog
        className="model-credits"
        ref={dialog}
        aria-label="Model credits"
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current?.close();
        }}
      >
        <header>
          <h3>Model credits</h3>
          <button type="button" aria-label="Close credits" onClick={() => dialog.current?.close()}>
            <ControlIcon name="close" />
          </button>
        </header>
        <ul>
          {cars.map((key) => {
            const credit = CARS[key].credit;
            if (!credit) return null;
            return (
              <li key={key}>
                <strong>{modelName(key)}</strong>
                <a
                  href={credit.url}
                  target="_blank"
                  rel="noopener"
                  aria-label={'Model by ' + credit.author}
                >
                  {credit.author}
                </a>
                <a href={credit.licenseUrl} target="_blank" rel="noopener">
                  {credit.license}
                </a>
                {credit.upstream && (
                  <a href={credit.upstream.url} target="_blank" rel="noopener">
                    Original by {credit.upstream.author}
                  </a>
                )}
              </li>
            );
          })}
        </ul>
        <p>Models adapted for real-time lighting, materials and interaction.</p>
      </dialog>
    </>
  );
}

function arrows(event: KeyboardEvent<HTMLDivElement>) {
  const target = event.target as HTMLButtonElement;
  const items = Array.from(event.currentTarget.querySelectorAll('button'));
  const i = items.indexOf(target);
  if (i < 0) return;
  const jump = items.filter((el) => el.offsetTop === items[0].offsetTop).length;
  const moves: Record<string, number> = {
    ArrowLeft: -1,
    ArrowRight: 1,
    ArrowUp: -jump,
    ArrowDown: jump,
    Home: -i,
    End: items.length - 1 - i,
  };
  if (!Object.hasOwn(moves, event.key)) return;
  event.preventDefault();
  items[(i + moves[event.key] + items.length) % items.length].focus();
}

type Props = { id: number; panel: Panel; waiting: boolean; select: (id: number) => void };
export function CollectionPanel({ id, panel, waiting, select }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const incoming = useMatchedSwap((s) => s.swap?.incoming);
  const active = incoming ?? id;
  const painting = panel === 'paint';
  const preset = useStudioPreset();
  const canPaint = !CARS[id].fixedLivery;
  useLayoutEffect(() => {
    const group = ref.current;
    (
      group?.querySelector<HTMLButtonElement>('button[aria-pressed=true]') ??
      group?.querySelector('button')
    )?.focus({ preventScroll: true });
    return cancelCarHint;
  }, [panel]);
  return (
    <section className="collection-panel" data-panel={panel} aria-label="Customize car">
      <header className="collection-heading">
        <div className="collection-tabs">
          <button type="button" aria-pressed={!painting} onClick={() => showPanel('cars')}>
            Collection
            {collection.includes(active) && (
              <small aria-hidden="true">
                {String(collection.indexOf(active) + 1).padStart(2, '0')} /{' '}
                {String(collection.length).padStart(2, '0')}
              </small>
            )}
          </button>
          {canPaint && (
            <button
              type="button"
              disabled={waiting}
              aria-pressed={painting}
              onClick={() => showPanel('paint')}
            >
              Paint
            </button>
          )}
        </div>
        <div className="collection-end">
          {!painting && <Credits id={id} />}
          <button type="button" onClick={() => showPanel(null)}>
            Done <ControlIcon name="check" />
          </button>
        </div>
      </header>
      <div
        className={painting ? 'collection-samples' : 'collection-strip'}
        key={panel}
        ref={ref}
        role="group"
        aria-label={painting ? 'Paint colors' : 'Car collection'}
        onKeyDown={arrows}
      >
        {painting ? (
          <PaintSamples id={id} waiting={waiting} />
        ) : (
          collection.map((key) => (
            <button
              type="button"
              key={key}
              aria-label={'Show ' + modelName(key)}
              aria-pressed={active === key}
              aria-busy={incoming === key}
              {...carIntent(key, waiting || key === active)}
              onClick={() => {
                cancelCarHint();
                if (key !== active) select(key);
                showPanel(null);
              }}
            >
              <span className="collection-still">
                <img
                  src={'/showroom/collection/photo-' + preset + '-' + key + '.jpg'}
                  alt=""
                  width="932"
                  height="474"
                />
              </span>
              <span className="collection-label">
                {displayNames[key]}
                {active === key && <ControlIcon name="check" />}
              </span>
            </button>
          ))
        )}
      </div>
    </section>
  );
}
