import { acceptWorkOrigin } from './ui/workIndexNavigation';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { EvidenceRoute } from './ui/creative/EvidenceRoute';
import { storyAtLocation } from './ui/creative/storyRoutes';
import './ui/composition-polish.css';
import './ui/portfolio-sequence.css';
import './ui/shorter-timing.css';
import './ui/portfolio-finish.css';
import './ui/scroll-choreography.css';
import './ui/featured-proof.css';
import './ui/showcase/work-sequence.css';
import './ui/observatory-and-engineering.css';
import './ui/garden-and-dinner.css';
import './ui/showroom-opening-and-finale.css';

const root = document.getElementById('root');
if (!root) throw new Error('#root element not found');

const initialSection = document.getElementById(location.hash.slice(1))?.dataset.section;
if (initialSection) history.replaceState(history.state, '', '#' + initialSection);

acceptWorkOrigin();
const story = storyAtLocation(location);
if (!story && location.hash === '#sec-work')
  document.documentElement.setAttribute('data-work-deep-link', '');

createRoot(root).render(
  <StrictMode>
    <EvidenceRoute initialStory={story}>{!story && <App />}</EvidenceRoute>
  </StrictMode>,
);
