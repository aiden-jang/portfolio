import { useEffect, useState } from 'react';
import { cancelSmoothScroll } from '../hooks/scrollNavigation';
import { COMMAND_MENU_EVENT } from './useCommandMenuEvents';

export function useHomeFormat() {
  const [agent, setAgent] = useState(() => location.hash === '#agent');
  useEffect(() => {
    const sync = () => setAgent(location.hash === '#agent');
    window.addEventListener('hashchange', sync);
    window.addEventListener('popstate', sync);
    return () => {
      window.removeEventListener('hashchange', sync);
      window.removeEventListener('popstate', sync);
    };
  }, []);

  function changeFormat(next: boolean) {
    if (next) {
      cancelSmoothScroll();
      history.pushState({ humanHash: location.hash }, '', '#agent');
    } else {
      const url = new URL(location.href);
      url.hash = history.state?.humanHash ?? '';
      history.pushState(null, '', url);
    }
    setAgent(next);
  }

  useEffect(() => {
    if (!agent) return;
    const exit = () => changeFormat(false);
    const shortcut = (event: KeyboardEvent) => {
      if (
        event.key === '?' ||
        ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k')
      )
        exit();
    };
    window.addEventListener(COMMAND_MENU_EVENT, exit);
    window.addEventListener('keydown', shortcut);
    return () => {
      window.removeEventListener(COMMAND_MENU_EVENT, exit);
      window.removeEventListener('keydown', shortcut);
    };
  }, [agent]);

  return { agent, changeFormat, setAgent };
}
