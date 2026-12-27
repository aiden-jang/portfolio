import { createRoot } from 'react-dom/client';
import { PortfolioFormat } from '../src/ui/PortfolioFormat';
import { AgentProfile } from './AgentProfile';
import { Monogram } from '../src/ui/Brand';
import { readOpeningTheme } from '../src/lighting';
import './base.css';

export function showProfile() {
  document.title = 'Agent profile · Aiden Jang';
  document.body.dataset.theme = readOpeningTheme();
  createRoot(document.getElementById('work-root')!).render(
    <div className="index-page">
      <header className="index-nav">
        <a href="/" aria-label="Aiden Jang’s portfolio">
          <Monogram />
        </a>
        <nav aria-label="Portfolio">
          <PortfolioFormat agent />
        </nav>
      </header>
      <AgentProfile />
    </div>,
  );
}
