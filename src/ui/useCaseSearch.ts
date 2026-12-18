import { useContext, useState, useEffect } from 'react';
import { SearchEvidence } from './creative/evidenceNavigation';
import type { Command } from './commands';

export function useCaseSearch(open: boolean, setOpen: (value: boolean) => void) {
  const [query, setQuery] = useState('');
  const enter = useContext(SearchEvidence);
  useEffect(() => {
    if (!open) setQuery('');
  }, [open]);
  function openCase(command: Command) {
    if (!command.storyId || !enter) return false;
    enter(command.storyId, () => {
      setQuery(query);
      setOpen(true);
    });
    return true;
  }
  return { query, setQuery, openCase };
}
