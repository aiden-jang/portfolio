import { supportLegacyProjectLinks } from './ui/legacyProjectLink';
import { readOpeningTheme } from './lighting';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { acceptWorkOrigin } from './ui/workIndexNavigation';
import { EvidenceRoute } from './ui/creative/EvidenceRoute';
import { storyAtLocation } from './ui/creative/storyRoutes';
import './ui/reading-presentation.css';
import './ui/showcase/iodine-timed.css';
import './ui/featured-proof.css';
import './ui/atmosphere.css';
import './ui/creative/feature-spreads.css';

supportLegacyProjectLinks();
const root = document.getElementById('root');
const story = storyAtLocation(location);
if (!root || !story) throw new Error('Missing case study');

acceptWorkOrigin();
document.body.dataset.theme = readOpeningTheme();

const mount = () => {
  createRoot(root).render(
    <StrictMode>
      <EvidenceRoute initialStory={story} />
    </StrictMode>,
  );
};

// WebKit can crash if React replaces the captured case while the Work reveal is running.
// The transition becomes available at pagereveal, just before the first animation frame.
const page: Document & { readonly activeViewTransition?: ViewTransition | null } = document;
if (
  'activeViewTransition' in page &&
  matchMedia('(prefers-reduced-motion: no-preference)').matches
) {
  // Never leave the static controls disabled if the browser stops sending frames.
  let mounted = false;
  const finish = () => {
    if (mounted) return;
    mounted = true;
    clearTimeout(deadline);
    mount();
  };
  const deadline = window.setTimeout(() => {
    const transition = page.activeViewTransition;
    if (transition) {
      void transition.ready.catch(() => {});
      transition.skipTransition();
    }
    finish();
  }, 900);
  requestAnimationFrame(() => {
    if (mounted) return;
    const transition = page.activeViewTransition;
    if (transition) void transition.finished.then(finish, finish);
    else finish();
  });
} else mount();
