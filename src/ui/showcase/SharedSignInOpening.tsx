import { Fragment, useState } from 'react';
import { ControlIcon } from '../ControlIcon';
import { ScreenshotImage } from '../ScreenshotImage';
import { ScreenshotViewer } from '../ScreenshotViewer';
import { platformScreenshots } from './platformScreenshots';
import './shared-signin-opening.css';

export function SharedSignInOpening() {
  const [view, setView] = useState<{ index: number; trigger: HTMLButtonElement } | null>(null);
  const selected = view && platformScreenshots[view.index];
  return (
    <>
      <figure
        className="shared-signin-opening"
        aria-label="Shared sign-in screenshots"
        onTouchStart={(event) => event.stopPropagation()}
      >
        {platformScreenshots.map((frame, index) => (
          <Fragment key={frame.key}>
            {index === 1 && (
              <span className="signin-flow-arrow" aria-hidden="true">
                <ControlIcon name="arrow" />
              </span>
            )}
            <figure className="signin-frame">
              <figcaption>{frame.heading}</figcaption>
              <button
                type="button"
                aria-label={`Inspect screenshot: ${frame.heading}`}
                onClick={(event) => setView({ index, trigger: event.currentTarget })}
              >
                <span className={index === 0 ? 'signin-hub-crop' : undefined}>
                  <ScreenshotImage src={frame.thumbnail} alt={frame.alt} />
                </span>
              </button>
            </figure>
          </Fragment>
        ))}
        <button
          type="button"
          className="signin-inspect"
          onClick={(event) => setView({ index: 0, trigger: event.currentTarget })}
        >
          <ControlIcon name="fit" /> Inspect screenshots
        </button>
      </figure>
      {view && selected && (
        <ScreenshotViewer
          name="Shared sign-in"
          alt={selected.alt}
          image={`/projects/${selected.key}.webp`}
          caption={selected.caption}
          returnFocus={view.trigger}
          onClose={() => setView(null)}
          navigation={{
            index: view.index,
            count: platformScreenshots.length,
            label: selected.heading,
            onSelect: (index) => setView({ ...view, index }),
          }}
        />
      )}
    </>
  );
}
