import type { RefObject } from 'react';
import { ControlIcon } from './ControlIcon';
import type { Command } from './commands';

type Props = {
  inputRef: RefObject<HTMLInputElement>;
  query: string;
  results: Command[];
  activeIndex: number;
  onQuery: (query: string) => void;
  onActive: (index: number) => void;
  onSelect: (command: Command) => void | Promise<void>;
  onClose: () => void;
};

export function CommandSearch({
  inputRef,
  query,
  results,
  activeIndex,
  onQuery,
  onActive,
  onSelect,
  onClose,
}: Props) {
  const selectWithKeys = (index: number) => {
    onActive(index);
    const command = results[index];
    if (command)
      document.getElementById(`command-${command.id}`)?.scrollIntoView({ block: 'nearest' });
  };
  return (
    <div className="command-menu-search">
      <ControlIcon name="search" />
      <input
        ref={inputRef}
        value={query}
        onChange={(event) => onQuery(event.target.value)}
        onKeyDown={(event) => {
          if (event.nativeEvent.isComposing || event.keyCode === 229) return;
          if (event.key === 'ArrowDown' && results.length) {
            event.preventDefault();
            selectWithKeys((activeIndex + 1) % results.length);
          }
          if (event.key === 'ArrowUp' && results.length) {
            event.preventDefault();
            selectWithKeys((activeIndex - 1 + results.length) % results.length);
          }
          if (event.key === 'Home' && results.length) {
            event.preventDefault();
            selectWithKeys(0);
          }
          if (event.key === 'End' && results.length) {
            event.preventDefault();
            selectWithKeys(results.length - 1);
          }
          if (event.key === 'Enter' && results[activeIndex]) {
            event.preventDefault();
            void onSelect(results[activeIndex]);
          }
        }}
        placeholder="Search work, cars and actions"
        autoComplete="off"
        spellCheck={false}
        role="combobox"
        aria-label="Search portfolio controls"
        aria-autocomplete="list"
        aria-expanded="true"
        aria-haspopup="listbox"
        aria-activedescendant={
          results[activeIndex] ? `command-${results[activeIndex].id}` : undefined
        }
        aria-controls="command-results"
        className="min-w-0 flex-1 bg-transparent font-[var(--font-display)] outline-none"
      />
      <button
        type="button"
        className="command-menu-close"
        aria-label="Close controls"
        onClick={onClose}
      >
        ×
      </button>
    </div>
  );
}

export function CommandHints() {
  return (
    <span className="keyboard-hint">
      <span>
        <kbd>↑ ↓</kbd> Browse
      </span>
      <span>
        <kbd>↵</kbd> Open
      </span>
      <span>
        <kbd>Esc</kbd> Close
      </span>
    </span>
  );
}
