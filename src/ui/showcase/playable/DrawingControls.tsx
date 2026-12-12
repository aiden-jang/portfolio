import { useEffect, useState, type ReactNode, type RefObject } from 'react';
import type { Stroke } from './portrait';
import { Icon } from './StudioIcon';
import { Pencils } from './Pencils';

export function DrawingControls({
  title,
  link,
  snapshot,
  warm,
  thumbnail,
  keyboard,
  freeTouch,
  selected,
  select,
  done,
  undo,
  hang,
}: {
  title: ReactNode;
  link: ReactNode;
  snapshot: Stroke[];
  warm: boolean;
  thumbnail: RefObject<HTMLCanvasElement>;
  keyboard: boolean;
  freeTouch: boolean;
  selected: number;
  select: (ink: number, name: string) => void;
  done: () => void;
  undo: () => void;
  hang: () => void;
}) {
  const marked = snapshot.length > 0;
  const showGuess = marked && !keyboard;
  const [guess, setGuess] = useState('');
  useEffect(() => {
    let live = true;
    if (!warm || !snapshot.length) setGuess('');
    else
      void import('./guessDrawing')
        .then(({ guessDrawing }) => {
          if (live) setGuess(guessDrawing(snapshot));
        })
        .catch(() => {
          if (live) setGuess('');
        });
    return () => {
      live = false;
    };
  }, [snapshot, warm]);

  return (
    <>
      <header className="ink-mast">
        <h2 id="studio-desk-title" tabIndex={-1}>
          {title}
        </h2>
        {link}
      </header>
      <footer className="ink-footer">
        <div className="ink-answer" data-guess={showGuess || undefined}>
          <p className="ink-guess" aria-live="polite">
            {marked ? guess || 'One more stroke…' : 'Draw for Bean.'}
          </p>
          <p className="ink-hint">
            {showGuess ? (
              'My guess'
            ) : keyboard ? (
              'Arrows draw · Space lifts the pencil'
            ) : (
              <>
                <span className="mouse-hint">I’ll guess as you draw.</span>
                <span className="finger-hint">
                  {freeTouch ? 'Draw anywhere with your finger.' : 'Choose a color to draw.'}
                </span>
              </>
            )}
          </p>
          {freeTouch && (
            <button type="button" className="ink-done" onClick={done}>
              Done
            </button>
          )}
        </div>
        <div className="ink-tools">
          <Pencils selected={selected} select={select} />
          <button
            type="button"
            className="ink-undo"
            aria-label="Undo last mark"
            onClick={undo}
            disabled={!marked}
          >
            <Icon name="undo" size={16} />
            <span>Undo</span>
          </button>
        </div>
        <button type="button" className="ink-hang" onClick={hang}>
          <canvas
            ref={thumbnail}
            className="ink-print"
            width={250}
            height={150}
            hidden={!marked}
            aria-hidden="true"
          />
          {marked ? 'Hang drawing' : 'Visit Bean’s room'} <Icon name="arrow" size={17} />
        </button>
      </footer>
    </>
  );
}
