import type { MouseEvent } from 'react';
import { SECTION_IDS, SECTION_LABELS, type SectionId } from '../config';
import { useAppStore } from '../store';
import { Brand } from './Brand';
import { ResumeButton } from './ResumeButton';
import './portfolio-header.css';
import './playable-route.css';
import './exhibition-header.css';

export function PortfolioHeader({ onLink }: { onLink: (id: SectionId) => void }) {
  const current = useAppStore((state) => SECTION_IDS[state.sectionIndex]);
  const jump = (event: MouseEvent<HTMLAnchorElement>, id: SectionId) => {
    if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    event.preventDefault();
    onLink(id);
  };
  const sectionLink = (id: SectionId) => (
    <a
      href={'#' + id}
      className={id === 'sec-contact' ? 'route-contact-link' : undefined}
      aria-current={current === id ? 'location' : undefined}
      onClick={(event) => jump(event, id)}
    >
      {SECTION_LABELS[id]}
    </a>
  );
  return (
    <header className="portfolio-header playable-header">
      <Brand onHome={() => onLink('sec-intro')} />
      <nav className="route-nav" aria-label="Portfolio navigation">
        {sectionLink('sec-experience')}
        <a href="/work/#projects-heading">Projects</a>
        {sectionLink('sec-contact')}
        <ResumeButton />
      </nav>
    </header>
  );
}
