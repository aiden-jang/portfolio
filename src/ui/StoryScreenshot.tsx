import { ControlIcon } from './ControlIcon';
import { useCallback, useId, useRef, useState, type ReactNode } from 'react';
import { ScreenshotImage } from './ScreenshotImage';
import { ScreenshotViewer } from './ScreenshotViewer';
import { ExpandIcon } from './ExpandIcon';

export function StoryScreenshot({
  image,
  alt,
  name,
  caption,
  actions,
  cover,
  detail,
}: {
  image: string;
  alt?: string;
  name: string;
  caption: string;
  actions?: ReactNode;
  cover?: string;
  detail?: { src: string; alt: string; prompt: ReactNode; caption: ReactNode };
}) {
  const [open, setOpen] = useState(false);
  const [failedImage, setFailedImage] = useState<string | null>(null);
  const unavailable = failedImage === image;
  const showDetail = detail && !unavailable && failedImage !== detail.src;
  const thumbnail = showDetail ? detail.src : image;
  const onUnavailable = useCallback(() => setFailedImage(thumbnail), [thumbnail]);
  const onReady = useCallback(
    () => setFailedImage((current) => (current === thumbnail ? null : current)),
    [thumbnail],
  );
  const trigger = useRef<HTMLButtonElement>(null);
  const promptId = useId();
  return (
    <figure
      className={cover ? 'story-screenshot reader-cover' : 'story-screenshot'}
      data-project={name}
      data-story-cover={cover}
    >
      <button
        ref={trigger}
        type="button"
        className="story-image-trigger"
        disabled={unavailable}
        onClick={() => setOpen(true)}
        aria-label={
          actions
            ? `View full screenshot of ${name}`
            : `Inspect screenshot: ${alt ?? `${name} case study`}`
        }
        aria-describedby={detail ? promptId : undefined}
      >
        <span
          className={cover ? 'story-image-crop reader-cover-frame' : 'story-image-crop'}
          data-showing-detail={showDetail || undefined}
        >
          <ScreenshotImage
            src={thumbnail}
            alt={showDetail ? detail.alt : (alt ?? `${name} product interface`)}
            onUnavailable={onUnavailable}
            onReady={onReady}
          />
          {detail && (
            <span id={promptId} className="story-image-prompt">
              {detail.prompt}
            </span>
          )}
        </span>
        {!unavailable &&
          (actions ? (
            <span className="story-view-full">
              View full screenshot <ControlIcon name="fit" />
            </span>
          ) : (
            <ExpandIcon />
          ))}
      </button>
      {actions || <figcaption>{detail?.caption ?? caption}</figcaption>}
      {open && (
        <ScreenshotViewer
          image={image}
          alt={alt}
          name={name}
          caption={caption}
          returnFocus={trigger.current}
          onClose={() => setOpen(false)}
        />
      )}
    </figure>
  );
}
