// Saved links predate the Meanwhile rename. Normalize only project identifiers.
export function currentProjectLink(href: string) {
  if (!href.includes('everythingisfine')) return href;
  const url = new URL(href);
  url.hash = url.hash.replace(
    /^#(work\/|project-|row-(?:demo-)?)everythingisfine$/,
    '#$1meanwhile',
  );
  for (const key of ['story', 'preview', 'indexRow']) {
    const value = url.searchParams.get(key);
    if (!value) continue;
    const current =
      key === 'preview'
        ? value.replace(/^everythingisfine(?=:\d+$)/, 'meanwhile')
        : key === 'indexRow'
          ? value.replace(/^(demo-)?everythingisfine$/, '$1meanwhile')
          : value.replace(/^everythingisfine$/, 'meanwhile');
    if (current !== value) url.searchParams.set(key, current);
  }
  return url.href;
}

export function supportLegacyProjectLinks() {
  function update() {
    const href = currentProjectLink(location.href);
    if (href !== location.href) history.replaceState(history.state, '', href);
  }
  update();
  window.addEventListener('hashchange', update);
  window.addEventListener('popstate', update);
}
