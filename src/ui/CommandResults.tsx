import { ControlIcon } from './ControlIcon';
import { commandGroup, type Command } from './commands';

type Props = {
  results: Command[];
  activeIndex: number;
  onActive: (index: number) => void;
  onSelect: (command: Command) => Promise<void>;
  studio?: Command;
  onClear: () => void;
};

export function CommandResults({
  results,
  activeIndex,
  onActive,
  onSelect,
  studio,
  onClear,
}: Props) {
  if (!results.length)
    return (
      <>
        <div id="command-results" role="listbox" className="sr-only" />
        <div className="command-empty">
          <p role="status">No matching controls.</p>
          <div>
            <button type="button" onClick={onClear}>
              Clear search
            </button>
            {studio && (
              <button type="button" onClick={() => void onSelect(studio)}>
                Explore Studio
              </button>
            )}
          </div>
        </div>
      </>
    );
  const groups = [...new Set(results.map(commandGroup))];
  const projectCount = results.filter((item) => item.group === 'Projects' && item.image).length;
  return (
    <div id="command-results" role="listbox" className="command-results">
      {groups.map((group) => {
        const entries = results.flatMap((command, index) =>
          commandGroup(command) === group ? [{ command, index }] : [],
        );
        return (
          <div key={group} role="group" aria-label={group}>
            <p className="command-group-label" aria-hidden="true">
              {group === 'Projects' && projectCount === 1 ? 'Project' : group}
            </p>
            {entries.map(({ command, index }) => (
              <button
                key={command.id}
                id={`command-${command.id}`}
                type="button"
                role="option"
                className={command.description ? 'command-preview' : undefined}
                aria-selected={index === activeIndex}
                onClick={() => void onSelect(command)}
                onMouseMove={() => onActive(index)}
              >
                <span className="command-entry">
                  {command.image && (
                    <img src={command.image} width={40} height={30} alt="" loading="lazy" />
                  )}
                  <span>
                    {command.label}
                    {command.description && <small>{command.description}</small>}
                  </span>
                </span>
                {command.description ? (
                  <ControlIcon className="command-arrow" name="arrow" />
                ) : (
                  <span className={command.group ? 'command-destination' : 'keyboard-hint'}>
                    {command.hint}
                  </span>
                )}
              </button>
            ))}
          </div>
        );
      })}
    </div>
  );
}
