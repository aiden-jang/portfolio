import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build, type Plugin } from 'vite';
import { quakeCaseEntry } from './quake-case-entry';

const origin = 'https://www.aidenjang.com';
const cases = {
  'request-batching': {
    id: 'ad-slot-details-120-1-api-call',
    title: 'Ad Slot Details went from about a minute to two seconds. | Aiden Jang',
    shareTitle: 'Ad Slot Details loads in 2s · Aiden Jang',
    description:
      'How batching 120 API requests into one cut page load time from about 60 seconds to 2.',
    image: '/projects/batch-share-49e00aef.png',
    alt: '120 requests merge into one. Page load time fell from about 60 seconds to 2.',
  },
  meanwhile: {
    id: 'everythingisfine',
    title: 'One quake. Two depths. | Aiden Jang',
    description: 'How meanwhile. matches two agencies’ earthquake reports and keeps both readings.',
    image: '/projects/meanwhile-share.jpg',
    alt: 'One quake. Two depths. A globe marks the Kamchatka event studied by USGS and EMSC.',
  },
  iodine: {
    id: 'iodine',
    title: 'An edit you can take back. | Aiden Jang',
    description:
      'Scoped terminal approvals, agent edit recovery and clickable file paths in Iodine.',
    image: '/projects/iodine-share.jpg',
    alt: 'Undo an agent edit. Iodine’s recovery example shows name.trim() and Undo edit.',
  },
} as const;

async function loadFeaturedCaseEntry() {
  // Use Vite's asset pipeline so the server markup references the same recording and poster as the client.
  const result = await build({
    configFile: false,
    publicDir: false,
    logLevel: 'error',
    base: '/',
    build: {
      ssr: fileURLToPath(new URL('./featured-case-entry.tsx', import.meta.url)),
      write: false,
      rollupOptions: {
        output: { inlineDynamicImports: true, paths: (id) => import.meta.resolve(id) },
      },
    },
  });
  const entry =
    'output' in result && result.output.find((output) => output.type === 'chunk' && output.isEntry);
  if (!entry || entry.type !== 'chunk') throw new Error('Missing featured case renderer');
  const module: typeof import('./featured-case-entry') = await import(
    'data:text/javascript;base64,' + Buffer.from(entry.code).toString('base64')
  );
  return module.featuredCaseEntry;
}

export function casePreviews(): Plugin {
  const template = 'case-template.html';
  const templateId = fileURLToPath(new URL('../' + template, import.meta.url));
  return {
    name: 'case-previews',
    apply: 'build',
    enforce: 'pre',
    resolveId(id) {
      if (id === templateId) return id;
    },
    load(id) {
      if (id !== templateId) return;
      const source = fileURLToPath(new URL('../index.html', import.meta.url));
      this.addWatchFile(source);
      return readFileSync(source, 'utf8').replace('/src/main.tsx', '/src/cases.tsx');
    },
    generateBundle: {
      order: 'post',
      async handler(_, bundle) {
        const asset = bundle[template];
        if (asset?.type !== 'asset') throw new Error('Missing case page template');
        const index = Buffer.from(asset.source).toString();
        delete bundle[template];
        const featuredCaseEntry = await loadFeaturedCaseEntry();
        for (const [slug, story] of Object.entries(cases)) {
          const pathname = '/cases/' + slug + '/';
          const url = origin + pathname;
          const shareTitle = 'shareTitle' in story ? story.shareTitle : story.title;
          const attributes: Record<string, string> = {
            description: story.description,
            'og:type': 'article',
            'og:title': shareTitle,
            'og:description': story.description,
            'og:url': url,
            'og:image': origin + story.image,
            'og:image:alt': story.alt,
            'twitter:title': shareTitle,
            'twitter:description': story.description,
            'twitter:image': origin + story.image,
            'twitter:image:alt': story.alt,
          };
          const page = index
            .replace(/<title>[^<]*<\/title>/, () => '<title>' + story.title + '</title>')
            .replace(/(<link rel="canonical" href=")[^"]+/, (_, prefix) => prefix + url)
            .replace(
              /(<meta\s+(?:name|property)="([^"]+)"\s+content=")[^"]*/g,
              (tag, prefix, key) => (key in attributes ? prefix + attributes[key] : tag),
            )
            .replace(/((?:href|src)=["'])\.\//g, '$1../../')
            .replace(/\s*<script type="application\/ld\+json">[\s\S]*?<\/script>/, '')
            .replace(
              /(<div id="root">\s*)<main\b[^>]*>[\s\S]*?<\/main>/,
              (_, root) =>
                root +
                (story.id === 'everythingisfine'
                  ? quakeCaseEntry()
                  : featuredCaseEntry(story.id, url)),
            );
          this.emitFile({
            type: 'asset',
            fileName: join('cases', slug, 'index.html'),
            source: page,
          });
        }
      },
    },
  };
}
