import { chapters, detailCarFor, type Chapter } from './chapters';
import { useAppStore } from '../store';

export function StudioChapters({
  chapter,
  onSelect,
}: {
  chapter: Chapter;
  onSelect: (chapter: Chapter) => void;
}) {
  const fallbackDetail = useAppStore((s) => detailCarFor(s.carIndex) !== s.carIndex);
  return (
    <div className="garage-studio-row studio-chapters" aria-label="Garage views" role="group">
      {(['walk', 'detail', 'lineup'] as const).map((name) => (
        <button key={name} aria-pressed={chapter === name} onClick={() => onSelect(name)}>
          {name === 'detail' && fallbackDetail ? 'RB16B details' : chapters[name]}
        </button>
      ))}
    </div>
  );
}
