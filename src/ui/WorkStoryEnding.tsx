import type { WorkDetail } from '../types';
import { ControlIcon } from './ControlIcon';

export function WorkStoryEnding({
  item,
  compact = false,
}: {
  item: WorkDetail;
  compact?: boolean;
}) {
  const links = [...(item.link ? [item.link] : []), ...(item.links ?? [])];
  if (!links.length) return null;
  return (
    <div className="work-story-ending">
      {links.map((link) => (
        <a
          key={link.url}
          href={link.url}
          target="_blank"
          rel="noopener"
          aria-describedby="external-link-hint"
        >
          {compact ? link.label.replace(/^Open /, '') : link.label}
          {compact ? <ControlIcon name="arrow" /> : <span aria-hidden="true">↗</span>}
        </a>
      ))}
    </div>
  );
}
