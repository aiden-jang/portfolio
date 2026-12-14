import { useState } from 'react';
import { PREVIEWS } from '../../data/projectPreviews';
import { ControlIcon } from '../ControlIcon';
import { ScreenshotViewer } from '../ScreenshotViewer';
import { platformScreenshots } from '../showcase/platformScreenshots';
import type { PersonalId } from '../personalRoutes';
import { plainClick } from '../workIndexNavigation';

type Frame = { image: string; label: string; caption: string; narrowImage?: string };

function screenshots(id: PersonalId): Frame[] {
  if (id === 'platform')
    return platformScreenshots.map(({ key, title, caption }) => ({
      image: '/projects/' + key + '.webp',
      label: title,
      caption,
    }));
  const preview = PREVIEWS[id];
  if (preview.states) return preview.states;
  if (id === 'wherever')
    return [
      {
        image: '/projects/wherever-vote.webp',
        narrowImage: '/projects/wherever-vote-mobile.webp',
        label: 'Restaurant vote',
        caption: 'A swipe on the pizza card in a sample room.',
      },
      {
        ...preview,
        narrowImage: '/projects/wherever-winner-mobile.webp',
        label: 'Winning restaurant',
      },
    ];
  if (id === 'worth')
    return [
      {
        image: '/projects/worth-verdict.webp',
        label: 'Verdict',
        caption: 'A drink marked as a favorite.',
      },
      { ...preview, label: 'Ranked collection' },
    ];
  return [{ ...preview, label: 'View screenshot' }];
}

export function ProjectScreens({ id, name }: { id: PersonalId; name: string }) {
  const [view, setView] = useState<{ index: number; trigger: HTMLAnchorElement } | null>(null);
  const frames = screenshots(id);
  const frame = view && frames[view.index];
  return (
    <div className="pp-screens">
      {frames.map(({ image, label }, index) => (
        <a
          key={image}
          href={image}
          onClick={(event) => {
            if (!plainClick(event)) return;
            event.preventDefault();
            setView({ index, trigger: event.currentTarget });
          }}
        >
          <ControlIcon name="fit" />
          {label}
        </a>
      ))}
      {view && frame && (
        <ScreenshotViewer
          name={name}
          image={frame.image}
          narrowImage={frame.narrowImage}
          caption={frame.caption}
          returnFocus={view.trigger}
          onClose={() => setView(null)}
          navigation={
            frames.length > 1
              ? {
                  index: view.index,
                  count: frames.length,
                  label: frame.label,
                  onSelect: (index) => setView({ ...view, index }),
                }
              : undefined
          }
        />
      )}
    </div>
  );
}
