import { createRoot } from 'react-dom/client';
import { receiveDinner } from '../../src/ui/dinnerVisit';
import { acceptWorkOrigin } from '../../src/ui/workIndexNavigation';
import { DinnerExhibit } from './DinnerExhibit';
import '../base.css';
import './index.css';
import './controls.css';
import './meal-print.css';
import './guest-check.css';
import './layout.css';

acceptWorkOrigin();
receiveDinner();
createRoot(document.getElementById('work-root')!).render(
  <>
    <span className="sr-only" id="external-link-hint">
      Opens in a new tab
    </span>
    <DinnerExhibit />
  </>,
);
