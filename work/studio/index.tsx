import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '../base.css';
import { Studio } from '../../src/ui/studio/Studio';
import { acceptWorkOrigin } from '../../src/ui/workIndexNavigation';

acceptWorkOrigin();
createRoot(document.getElementById('work-root')!).render(
  <StrictMode>
    <Studio />
  </StrictMode>,
);
