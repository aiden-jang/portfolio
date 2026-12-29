import type { ReactNode } from 'react';
import type { Scene } from '../../data/caseScenes';
import { ControlIcon } from '../ControlIcon';
import { prefersReducedMotion } from '../../hooks/reducedMotion';

export function CaseOpening({
  scene,
  company,
  children,
}: {
  scene: Scene;
  company: string;
  children: ReactNode;
}) {
  function showNotes() {
    const notes = document.getElementById('case-notes');
    notes?.focus({ preventScroll: true });
    notes?.scrollIntoView({ behavior: prefersReducedMotion() ? 'instant' : 'smooth' });
  }

  return (
    <div className="case-scene">
      <header className="creative-case-heading">
        <small>
          {company}
          <i aria-hidden="true" />
          {scene.focus}
        </small>
        <h1 tabIndex={-1}>
          {scene.title}
          <span aria-hidden="true">.</span>
        </h1>
        <p>{scene.intro}</p>
        <button className="case-notes-link" onClick={showNotes} type="button">
          Project notes <ControlIcon name="arrow" />
        </button>
      </header>
      <div id="demo">{children}</div>
    </div>
  );
}
