import { currentProjectLink } from '../src/ui/legacyProjectLink';
import { oldWorkLink } from '../src/ui/collectionLinks';
import './index.css';

// The fragment never reaches the server. Resolve old bookmarks before loading any UI.
async function enter() {
  if (new URLSearchParams(location.search).has('links')) return;
  if (new URLSearchParams(location.search).get('story') === 'dinner') {
    await import('./dinner/index');
    return;
  }
  const url = new URL(currentProjectLink(location.href));
  const target = oldWorkLink(url.hash);
  if (target) {
    location.replace(target);
    return;
  }
  const { showProfile } = await import('./profile');
  showProfile();
  window.addEventListener('hashchange', () => {
    const link = oldWorkLink(location.hash);
    if (link) location.replace(link);
  });
}
void enter();
