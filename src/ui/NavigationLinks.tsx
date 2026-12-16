import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { ControlIcon } from './ControlIcon';

export function NavigationLinks({ children }: { children: ReactNode }) {
  const id = useId();
  const [expanded, setExpanded] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!expanded) return;
    const dismiss = (event: Event) => {
      const target = event.target as Node;
      if (!panel.current?.contains(target) && !button.current?.contains(target)) setExpanded(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setExpanded(false);
      button.current?.focus();
    };
    document.addEventListener('pointerdown', dismiss);
    document.addEventListener('focusin', dismiss);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', dismiss);
      document.removeEventListener('focusin', dismiss);
      document.removeEventListener('keydown', escape);
    };
  }, [expanded]);

  return (
    <>
      <button
        className="navigation-toggle"
        type="button"
        ref={button}
        aria-label="Navigation menu"
        aria-expanded={expanded}
        aria-controls={id}
        onClick={() => setExpanded(!expanded)}
      >
        <ControlIcon name={expanded ? 'close' : 'menu'} />
      </button>
      <div className="navigation-links" ref={panel} id={id} onClick={() => setExpanded(false)}>
        {children}
      </div>
    </>
  );
}
