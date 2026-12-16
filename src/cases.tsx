import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { acceptWorkOrigin } from './ui/workIndexNavigation';
import { EvidenceRoute } from './ui/creative/EvidenceRoute';
import { storyAtLocation } from './ui/creative/storyRoutes';
import './ui/reading-presentation.css';
import './ui/showcase/iodine-timed.css';
import './ui/featured-proof.css';
import './ui/work-transition.css';

const root = document.getElementById('root');
const story = storyAtLocation(location);
if (!root || !story) throw new Error('Missing case study');

acceptWorkOrigin();
createRoot(root).render(
  <StrictMode>
    <EvidenceRoute initialStory={story} />
  </StrictMode>,
);
