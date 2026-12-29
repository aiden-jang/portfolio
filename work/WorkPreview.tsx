import { useEffect, useRef, useState } from 'react';
import { kamchatkaExample } from '../src/data/kamchatkaExample';
import edit from '../src/data/iodineExample.json';
import './work-preview.css';

const quake = kamchatkaExample.sources[0];
const [prefix, suffix] = edit.after.split('\n')[1].trim().split('name.trim()');

function QuakePreview({ active }: { active: boolean }) {
  return (
    <>
      <span className="preview-stars" />
      <span className="preview-world">
        <img
          src="/projects/atlas-globe-desktop.webp"
          width="1170"
          height="765"
          loading="lazy"
          alt=""
        />
        <span className="preview-epicentre">
          <i />
          <i />
          <i />
        </span>
      </span>
      <span className="preview-shadow" />
      <span className="preview-location" id="preview-quake">
        <span className="preview-magnitude">
          <svg viewBox="0 0 34 22" aria-hidden="true">
            <path d="M1 11h5l2-4 2 8 3-13 4 18 3-13 2 7 2-5 1 2h8" />
          </svg>
          M{quake.magnitude} earthquake
        </span>
        <span className="preview-place">Kamchatka</span>
        <span className="preview-detail">
          {active ? quake.depthKm.toFixed(1) + ' km deep · ' + quake.name : kamchatkaExample.date}
        </span>
      </span>
    </>
  );
}

function EditPreview({ active }: { active: boolean }) {
  return (
    <>
      <span className="preview-file" id="preview-edit">
        <span>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M5 2h9l5 5v15H5zM14 2v6h5M8 12h8M8 16h6" />
          </svg>
          {edit.file}
        </span>
        <span className="preview-status">{active ? 'Restored' : 'Agent edit'}</span>
        <span className="sr-only">
          {active ? 'Removed .trim() from name' : 'Added .trim() to name'}
        </span>
      </span>
      <span className="preview-line" aria-hidden="true">
        <span className="preview-number">2</span>
        <code>
          <span className="preview-keyword">return </span>
          {prefix.slice('return '.length)}
          <span className="preview-name">name</span>
          <span className="preview-token" data-removed={active ? '.trim()' : undefined}>
            {active ? null : '.trim()'}
          </span>
          <span className="preview-caret" />
          {suffix}
        </code>
      </span>
    </>
  );
}

type PreviewState = 'idle' | 'hover' | 'focus' | 'pinned';
export function WorkPreview({ id }: { id: 'meanwhile' | 'iodine' }) {
  const [state, setState] = useState<PreviewState>('idle');
  const timer = useRef<number>();
  const clearHover = () => window.clearTimeout(timer.current);
  useEffect(() => clearHover, []);
  const active = state !== 'idle';
  const globe = id === 'meanwhile';
  const action = globe
    ? active
      ? 'Reset view'
      : 'Locate quake'
    : active
      ? 'Replay edit'
      : 'Undo change';

  return (
    <div className="index-project-cover index-preview" data-active={active || undefined}>
      {globe ? <QuakePreview active={active} /> : <EditPreview active={active} />}
      <button
        type="button"
        className="cover-trigger"
        data-work-row={'cover-' + id}
        aria-label={action + (globe ? ' — meanwhile.' : ' — Iodine')}
        aria-describedby={globe ? 'preview-quake' : 'preview-edit'}
        onPointerEnter={(event) => {
          if (event.pointerType !== 'mouse') return;
          clearHover();
          timer.current = window.setTimeout(
            () => setState((current) => (current === 'idle' ? 'hover' : current)),
            150,
          );
        }}
        onPointerLeave={() => {
          clearHover();
          setState((current) => (current === 'hover' ? 'idle' : current));
        }}
        onPointerDown={clearHover}
        onFocus={(event) => {
          if (event.currentTarget.matches(':focus-visible'))
            setState((current) => (current === 'pinned' ? current : 'focus'));
        }}
        onBlur={() => setState((current) => (current === 'focus' ? 'idle' : current))}
        onClick={() => {
          clearHover();
          setState(active ? 'idle' : 'pinned');
        }}
        onKeyDown={(event) => {
          if (event.key === 'Escape' && active) {
            event.preventDefault();
            clearHover();
            setState('idle');
          }
        }}
      >
        <span className="preview-action">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            {globe ? (
              <>
                <circle cx="12" cy="12" r="8" />
                <circle cx="12" cy="12" r="2" fill="currentColor" />
                <path d="M12 1v5M12 18v5M1 12h5M18 12h5" />
              </>
            ) : (
              <path d="M9 3 3 9l6 6M3 9h11a6 6 0 0 1 0 12h-2" />
            )}
          </svg>
          {action}
        </span>
      </button>
    </div>
  );
}
