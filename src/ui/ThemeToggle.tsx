import { LIGHTING_LABELS, LIGHTING_MODES } from '../lighting';
import { useAppStore } from '../store';

export function ThemeToggle() {
  const theme = useAppStore((state) => state.themeName);
  const set = useAppStore((state) => state.setThemeName);
  return (
    <div className="lighting-options" role="group" aria-label="Lighting" aria-keyshortcuts="B">
      {LIGHTING_MODES.map((mode) => (
        <button
          type="button"
          key={mode}
          data-light={mode}
          aria-pressed={theme === mode}
          onClick={() => set(mode)}
        >
          <span>{LIGHTING_LABELS[mode]}</span>
        </button>
      ))}
    </div>
  );
}

export const MobileThemeButton = ThemeToggle;
