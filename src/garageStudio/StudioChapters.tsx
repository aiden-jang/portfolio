import { chapters, detailCarFor, type Chapter } from './chapters';
import { useAppStore } from '../store';

function useGarageViews() {
  const fallbackDetail = useAppStore((s) => detailCarFor(s.carIndex) !== s.carIndex);
  return (['walk', 'detail', 'lineup'] as const).map((name) => ({
    name,
    label: name === 'detail' && fallbackDetail ? 'Explore RB16B' : chapters[name],
  }));
}

type Props = {
  chapter: Chapter;
  onSelect: (chapter: Chapter) => void;
};

export function StudioChapterPicker({
  chapter,
  onSelect,
  disabled,
}: Props & { disabled: boolean }) {
  const views = useGarageViews();
  return (
    <select
      aria-label="Garage view"
      value={chapter}
      disabled={disabled}
      onChange={(event) => onSelect(event.target.value as Chapter)}
    >
      {chapter === 'light' && <option value="light">{chapters.light}</option>}
      {views.map(({ name, label }) => (
        <option key={name} value={name}>
          {label}
        </option>
      ))}
    </select>
  );
}

export function StudioChapters({ chapter, onSelect }: Props) {
  const views = useGarageViews();
  return (
    <div className="garage-studio-row studio-chapters" aria-label="Garage views" role="group">
      {views.map(({ name, label }) => (
        <button key={name} aria-pressed={chapter === name} onClick={() => onSelect(name)}>
          {label}
        </button>
      ))}
    </div>
  );
}
