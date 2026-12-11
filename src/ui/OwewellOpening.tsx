import { useRef, useState } from 'react';
import { PREVIEWS } from '../data/projectPreviews';
import { ExpandIcon } from './ExpandIcon';
import { ScreenshotViewer } from './ScreenshotViewer';
import './owewell-opening.css';

export function OwewellOpening() {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  return (
    <figure className="story-screenshot owewell-receipt" data-project="owewell">
      <button
        className="story-image-trigger"
        type="button"
        ref={trigger}
        onClick={() => setOpen(true)}
        aria-label="Inspect full bill. You paid $48.00. You and Alex split it equally. Alex owes you $24.00."
      >
        <span className="story-image-crop owewell-receipt-frame" aria-hidden="true">
          <span className="owewell-ticket">
            <span className="owewell-ticket-bill">
              <span className="owewell-ticket-label">Bill total</span>
              <span className="owewell-ticket-amount">
                $48<small>.00</small>
              </span>
              <span className="owewell-ticket-detail">Paid by you</span>
            </span>
            <span className="owewell-ticket-stub">
              <span className="owewell-ticket-label">Alex owes you</span>
              <span className="owewell-ticket-amount">
                $24<small>.00</small>
              </span>
              <span className="owewell-ticket-detail">Split equally</span>
            </span>
          </span>
        </span>
        <ExpandIcon />
      </button>
      {open && (
        <ScreenshotViewer
          image={PREVIEWS.owewell.image}
          name="owewell"
          caption={PREVIEWS.owewell.caption}
          returnFocus={trigger.current}
          onClose={() => setOpen(false)}
        />
      )}
    </figure>
  );
}
