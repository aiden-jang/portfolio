import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build, type Plugin } from 'vite';
import { caseScenes } from '../src/data/caseScenes';
import { personalAtPath, personalIds } from '../src/ui/personalRoutes';
import { storyIds, storyAtLocation } from '../src/ui/creative/storyRoutes';
import { caseMetadata, pageSlugs, type CaseId } from './case-metadata';

const transitionFile = fileURLToPath(new URL('../src/ui/work-transition.css', import.meta.url));

type CaseEntry = typeof import('./featured-case-entry').featuredCaseEntry;

function casePage(index: string, id: CaseId, render: CaseEntry) {
  const { title, url, attributes } = caseMetadata(id);
  // Chromium can opt out at first paint if the case transition is in a separate stylesheet.
  const transition = readFileSync(transitionFile, 'utf8');
  // Touch WebKit can freeze a captured, scrolling index. Let the case animate on its own.
  const media = Object.hasOwn(caseScenes, id) ? ' media="(width > 850px) and (hover: hover)"' : '';
  return index
    .replace(/<title>[^<]*<\/title>/, () => '<title>' + title + '</title>')
    .replace('</title>', () => '</title>\n    <style' + media + '>' + transition + '</style>')
    .replace(/(<link rel="canonical" href=")[^"]+/, (_, prefix) => prefix + url)
    .replace(/(<meta\s+(?:name|property)="([^"]+)"\s+content=")[^"]*/g, (tag, prefix, key) =>
      key in attributes ? prefix + attributes[key] : tag,
    )
    .replace(/((?:href|src)=["'])\.\//g, '$1../../')
    .replace(/\s*<script type="application\/ld\+json">[\s\S]*?<\/script>/, '')
    .replace(
      /(<div id="root">\s*)<main\b[^>]*>[\s\S]*?<\/main>/,
      (_, root) => root + render(id, url),
    );
}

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
  const classic = fileURLToPath(new URL('../classic/index.html', import.meta.url));
  const pages = [
    { template: 'case-template.html', entry: '/src/cases.tsx', ids: storyIds },
    { template: 'personal-template.html', entry: '/src/personal.tsx', ids: personalIds },
  ];
  const templates = new Map(
    pages.map(({ template, entry }) => [
      fileURLToPath(new URL('../' + template, import.meta.url)),
      entry,
    ]),
  );
  return {
    name: 'case-previews',
    enforce: 'pre',
    transformIndexHtml: {
      order: 'pre',
      async handler(_html, context) {
        if (!context.server) return;
        const { pathname } = new URL(context.originalUrl ?? context.path, 'http://localhost');
        const personal = personalAtPath(pathname);
        const id = personal ?? storyAtLocation({ pathname, search: '' });
        if (!id) return;
        const entry = await context.server.ssrLoadModule('/scripts/featured-case-entry.tsx');
        return casePage(
          readFileSync(classic, 'utf8').replace(
            '/src/main.tsx',
            personal ? '/src/personal.tsx' : '/src/cases.tsx',
          ),
          id,
          entry.featuredCaseEntry,
        );
      },
    },
    resolveId(id) {
      if (templates.has(id)) return id;
    },
    load(id) {
      const entry = templates.get(id);
      if (!entry) return;
      this.addWatchFile(classic);
      this.addWatchFile(transitionFile);
      return readFileSync(classic, 'utf8').replace('/src/main.tsx', entry);
    },
    generateBundle: {
      order: 'post',
      async handler(_, bundle) {
        const render = await loadFeaturedCaseEntry();
        for (const { template, ids } of pages) {
          const asset = bundle[template];
          if (asset?.type !== 'asset') throw new Error('Missing case page template ' + template);
          const index = Buffer.from(asset.source).toString();
          delete bundle[template];
          for (const id of ids) {
            this.emitFile({
              type: 'asset',
              fileName: join('cases', pageSlugs[id], 'index.html'),
              source: casePage(index, id, render),
            });
          }
        }
      },
    },
  };
}
