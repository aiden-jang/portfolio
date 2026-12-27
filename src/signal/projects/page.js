import './fonts.css';
import {
  acceptWorkOrigin,
  followRelatedStory,
  followWorkIndex,
  indexHref,
} from '../../ui/workIndexNavigation';
import { renderProject } from './view.js';
const root = document.getElementById('story');
acceptWorkOrigin();
renderProject(root, root.dataset.case);
const index = root.querySelector('.all-work');
index.href = indexHref();
if (index.hash.startsWith('#engineering')) index.firstChild.textContent = 'Engineering ';
index.addEventListener('click', followWorkIndex);
root.querySelector('.project-next').addEventListener('click', followRelatedStory);

// After reloading an in-page project, Back can change the URL without loading Signal.
if (history.state?.key === root.dataset.case) {
  addEventListener('popstate', () => {
    if (location.pathname !== '/' && location.pathname !== '/index.html') return;
    const projectReturn = { key: root.dataset.case, selected: root.dataset.variant === 'b' };
    history.replaceState({ ...history.state, projectReturn }, '');
    location.reload();
  });
}
