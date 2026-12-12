import { resumeHref } from '../data/contact';
import { ControlIcon } from './ControlIcon';

export function ResumeButton({ inline = false }: { inline?: boolean } = {}) {
  return (
    <a
      href={resumeHref}
      aria-label="Résumé (PDF, opens in a new tab)"
      target="_blank"
      rel="noopener noreferrer"
      className={
        inline
          ? 'resume-link'
          : `
        group pointer-events-auto
        inline-flex items-center justify-center gap-1.5
        px-4 py-1.5 min-h-[44px] md:px-3.5 md:min-h-0 rounded-full
        border border-[var(--color-line)]
        font-[var(--font-mono)] text-[0.7rem] tracking-[0.22em] uppercase
        text-[var(--color-fg)] no-underline
        transition-colors duration-200
        hover:border-[var(--color-neon)] hover:text-[var(--color-neon)]
      `
      }
    >
      <span>Résumé</span>
      {inline ? (
        <ControlIcon name="arrow" />
      ) : (
        <span
          aria-hidden
          className="text-[var(--color-muted)] transition-colors group-hover:text-[var(--color-neon)]"
        >
          ↗
        </span>
      )}
    </a>
  );
}
