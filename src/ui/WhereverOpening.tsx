import { useRef, useState } from 'react';
import { ExpandIcon } from './ExpandIcon';
import { ScreenshotImage } from './ScreenshotImage';
import { ScreenshotViewer } from './ScreenshotViewer';
import './wherever-opening.css';

const round = [
  {
    image: '/projects/wherever-vote.webp',
    narrowImage: '/projects/wherever-vote-mobile.webp',
    detail: '/projects/wherever-vote-detail.webp',
    narrowDetail: '/projects/wherever-vote-detail-mobile.webp',
    title: 'Pizza, mid-swipe',
    description: 'A tilted Late Night Pizza Decisions card with Nope and Yes, please options.',
  },
  {
    image: '/projects/wherever-winner.webp',
    narrowImage: '/projects/wherever-winner-mobile.webp',
    detail: '/projects/wherever-winner-detail.webp',
    narrowDetail: '/projects/wherever-winner-detail-mobile.webp',
    title: 'Ramen wins, 2 of 2',
    description: 'Noodle Situation won the round with two votes out of two.',
  },
];

export function WhereverOpening() {
  const [view, setView] = useState<number | null>(null);
  const trigger = useRef<HTMLButtonElement | null>(null);
  const selected = view === null ? undefined : round[view];
  return (
    <section className="wherever-round" aria-label="A round of restaurant voting">
      {round.map(({ detail, narrowDetail, title, description }, index) => (
        <figure key={detail}>
          <figcaption>{title}</figcaption>
          <button
            type="button"
            className="story-image-trigger"
            aria-label={`Inspect screenshot: ${title}`}
            onClick={(event) => {
              trigger.current = event.currentTarget;
              setView(index);
            }}
          >
            <ScreenshotImage src={detail} narrowSrc={narrowDetail} alt={description} />
            <ExpandIcon />
          </button>
        </figure>
      ))}
      {selected && view !== null && (
        <ScreenshotViewer
          name="wherever"
          image={selected.image}
          narrowImage={selected.narrowImage}
          caption={selected.description}
          returnFocus={trigger.current}
          onClose={() => setView(null)}
          navigation={{
            index: view,
            count: round.length,
            label: selected.title,
            onSelect: setView,
          }}
        />
      )}
    </section>
  );
}
