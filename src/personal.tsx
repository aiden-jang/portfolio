import { readOpeningTheme } from './lighting';
import { StrictMode } from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { receiveDinner } from './ui/dinnerVisit';
import { PersonalProject } from './ui/personal/PersonalProject';
import { personalAtPath } from './ui/personalRoutes';
import { acceptWorkOrigin } from './ui/workIndexNavigation';
import './ui/work-transition.css';
import './ui/atmosphere.css';

const root = document.getElementById('root');
const id = personalAtPath(location.pathname);
if (!root || !id) throw new Error('Missing project page');

acceptWorkOrigin();
receiveDinner();
document.body.dataset.theme = readOpeningTheme();
// Attach the return link in the same turn that consumes the saved meal.
const page = createRoot(root);
flushSync(() => {
  page.render(
    <StrictMode>
      <PersonalProject id={id} />
    </StrictMode>,
  );
});
