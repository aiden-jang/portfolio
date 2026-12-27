import { readFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import type { Plugin } from 'vite';

export function portfolioIcons(): Plugin {
  let publicDir: string;
  return {
    name: 'portfolio-icons',
    apply: 'build',
    configResolved(config) {
      publicDir = config.publicDir;
    },
    generateBundle: {
      order: 'post',
      handler(_, bundle) {
        const filenames = new Map<string, string>();
        const emit = (
          name: string,
          source: string | Buffer = readFileSync(join(publicDir, name)),
        ) => {
          const ref = this.emitFile({ type: 'asset', name, source });
          const filename = this.getFileName(ref);
          filenames.set(name, filename);
          return filename;
        };
        for (const name of [
          'favicon-32.png',
          'favicon-after-hours.svg',
          'apple-touch-icon-after-hours.png',
          'pinned-tab.svg',
        ])
          emit(name);

        const manifestName = 'manifest.webmanifest';
        const manifest = JSON.parse(readFileSync(join(publicDir, manifestName), 'utf8'));
        for (const icon of manifest.icons) icon.src = '/' + emit(basename(icon.src));
        emit(manifestName, JSON.stringify(manifest));

        // Signal can push a nested project URL without replacing the homepage head.
        const versionLinks = (html: string, absolute = false) =>
          html.replace(
            /(<link\b[^>]*?\bhref=")(\/|(?:\.\.?\/)*)([^/"]+)"/g,
            (tag, before, prefix, name) =>
              filenames.has(name)
                ? before + (absolute ? '/' : prefix) + filenames.get(name) + '"'
                : tag,
          );
        for (const output of Object.values(bundle)) {
          if (output.type === 'asset' && output.fileName.endsWith('.html')) {
            output.source = versionLinks(
              Buffer.from(output.source).toString('utf8'),
              output.fileName === 'index.html',
            );
          }
        }
        // Vite copies the public 404 page without transforming its head.
        this.emitFile({
          type: 'asset',
          fileName: '404.html',
          source: versionLinks(readFileSync(join(publicDir, '404.html'), 'utf8')),
        });
      },
    },
  };
}
