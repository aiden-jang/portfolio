import type { Plugin } from 'vite';
import { requestFrame } from './request-frame';
import { decks, ids, names, projectMarkup } from '../src/signal/projects/markup';

export function projectPages(): Plugin {
  return {
    name: 'project-pages',
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        const slug = html.match(/<main id="story" data-case="([\w-]+)"/)?.[1];
        if (!slug) return;
        const index = ids.indexOf(slug);
        if (index < 0) throw new Error('Unknown project ' + slug);
        const url = 'https://www.aidenjang.com/work/' + slug + '/';
        const title = names[index] + ' · Aiden Jang';
        const description = decks[index];
        const image = 'https://www.aidenjang.com/projects/' + slug + '-overview.jpg';
        const alt = [
          'A glowing marker over Kamchatka connects the USGS and EMSC estimates on the Meanwhile globe.',
          'The Iodine editor highlights the agent’s .trim() edit in greeting.ts.',
          'A wave of 120 API requests converges into a single request for an ad slot.',
        ][index];
        const meta = {
          description,
          'og:type': 'article',
          'og:site_name': 'Aiden Jang',
          'og:title': title,
          'og:description': description,
          'og:url': url,
          'og:image': image,
          'og:image:width': '1200',
          'og:image:height': '630',
          'og:image:alt': alt,
          'twitter:card': 'summary_large_image',
          'twitter:title': title,
          'twitter:description': description,
          'twitter:image': image,
          'twitter:image:alt': alt,
        };
        return {
          html: html.replace('<!-- project -->', () =>
            projectMarkup(index, slug === 'request-batching' ? requestFrame() : ''),
          ),
          tags: [
            { tag: 'title', children: title },
            { tag: 'link', attrs: { rel: 'canonical', href: url } },
            ...Object.entries(meta).map(([key, content]) => ({
              tag: 'meta',
              injectTo: 'head' as const,
              attrs: { [key.startsWith('og:') ? 'property' : 'name']: key, content },
            })),
          ],
        };
      },
    },
  };
}
