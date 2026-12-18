import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ControlIcon } from '../ControlIcon';
import { framePath } from './rear-finish-art';
import './garage-notes.css';

export function GarageNotes() {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  function dismiss() {
    setOpen(false);
    trigger.current?.focus({ preventScroll: true });
  }
  return (
    <>
      <button
        type="button"
        className="garage-notes-link"
        ref={trigger}
        aria-haspopup="dialog"
        onClick={(e) => {
          e.currentTarget.focus({ preventScroll: true });
          setOpen(true);
        }}
      >
        How I built this Garage <ControlIcon name="arrow" />
      </button>
      {open && createPortal(<BuildNote onDismiss={dismiss} />, document.body)}
    </>
  );
}

function BuildNote({ onDismiss }: { onDismiss: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null),
    [frame, pick] = useState(6);
  useEffect(() => {
    dialog.current?.showModal();
  }, []);
  return (
    <dialog
      className="garage-notes"
      onClose={onDismiss}
      ref={dialog}
      aria-label="How I built the Garage"
    >
      <button
        className="garage-notes-close"
        aria-label="Close build notes"
        onClick={() => dialog.current?.close()}
      >
        <ControlIcon name="close" />
      </button>
      <h2>
        Getting the first
        <br />
        frame <em>right.</em>
      </h2>
      <p>
        I wanted the car to be there as soon as you arrived. I start with a still, then hand the
        same shot to a lighter Corvette model.
      </p>
      <img
        alt="Corvette in the opening light"
        src="/showroom/corvette/after-hours-desktop@2x.webp"
      />
      <dl>
        <div>
          <dt>Opening model</dt>
          <dd>≈ 4 MiB</dd>
        </div>
        <div>
          <dt>Garage model</dt>
          <dd>≈ 23 MiB</dd>
        </div>
      </dl>
      <p>
        When you explore the Garage, the detailed model takes over. If 3D is unavailable, the still
        keeps the page usable.
      </p>
      <h3>Closing on the F40</h3>
      <p>
        I kept the rear wing in place across 13 frames. Choose a frame to see where the paint starts
        catching the light.
      </p>
      <figure className="garage-frames">
        <img
          src={framePath('desktop', frame)}
          alt={'Ferrari F40, frame ' + (frame + 1) + ' of 13'}
        />
        <figcaption>
          <span>Clay</span>
          <output aria-live="polite">{String(frame + 1).padStart(2, '0')} / 13</output>
          <span>Paint</span>
        </figcaption>
        <div>
          {[0, 3, 6, 9, 12].map((n) => (
            <button
              type="button"
              key={n}
              onClick={() => pick(n)}
              aria-label={'Show frame ' + (n + 1)}
              aria-pressed={frame === n}
            >
              <img src={framePath('desktop', n)} alt="" />
            </button>
          ))}
        </div>
      </figure>
      <button className="garage-notes-link" onClick={() => dialog.current?.close()}>
        Back to the F40 <ControlIcon name="arrow" />
      </button>
    </dialog>
  );
}
