import { supportLegacyProjectLinks } from './ui/legacyProjectLink';
import { acceptWorkOrigin } from './ui/workIndexNavigation';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { EvidenceRoute } from './ui/creative/EvidenceRoute';
import { storyAtLocation, legacyCase, evidenceHref } from './ui/creative/storyRoutes';
import './ui/composition-polish.css';
import './ui/portfolio-sequence.css';
import './ui/scroll-choreography.css';
import './ui/featured-proof.css';
import './ui/showcase/work-sequence.css';
import './ui/observatory-and-engineering.css';
import './ui/garden-and-dinner.css';
import './ui/showroom-opening-and-finale.css';
import './ui/blue-hour.css';
import './ui/showroom-controls.css';
import './ui/atmosphere.css';
import './ui/creative/feature-spreads.css';
import './ui/showcase/feature-light.css';

import { Dusk } from './dusk/Dusk';

supportLegacyProjectLinks();
const root = document.getElementById('root');
if (!root) throw new Error('#root element not found');

const initialSection = document.getElementById(location.hash.slice(1))?.dataset.section;
if (initialSection) history.replaceState(history.state, '', '#' + initialSection);

acceptWorkOrigin();
const legacy = legacyCase(location.hash);
if (legacy) history.replaceState(history.state, '', evidenceHref(legacy));
const story = storyAtLocation(location);
if (!story && location.hash === '#sec-work')
  document.documentElement.setAttribute('data-work-deep-link', '');

createRoot(root).render(
  <StrictMode>
    {document.documentElement.hasAttribute('data-dusk') && !initialSection ? (
      <Dusk />
    ) : (
      <EvidenceRoute initialStory={story}>{!story && <App />}</EvidenceRoute>
    )}
  </StrictMode>,
);
