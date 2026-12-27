import { createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { Gallery } from './CollectionView';
import type { Collection } from '../ui/collectionLinks';

let root: Root | undefined;
export function display(host: HTMLElement, section: Collection) {
  root ??= createRoot(host);
  root.render(createElement(Gallery, { key: section, section }));
}
export function clear() {
  root?.render(null);
}
