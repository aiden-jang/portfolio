import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Plugin } from 'vite';

// A Windows checkout can turn Git symlinks into plain text containing the target name.
const aliases = new Map([
  ['/projects/publisher-platform-share.jpg', '/projects/sponsorship-inventory-share.jpg'],
  ['/favicon.svg', '/favicon-after-hours.svg'],
  ['/apple-touch-icon.png', '/apple-touch-icon-after-hours.png'],
]);

export function publicAliases(): Plugin {
  let publicDir: string;
  return {
    name: 'public-aliases',
    configResolved(config) {
      publicDir = config.publicDir;
    },
    configureServer(server) {
      server.middlewares.use((request, _response, next) => {
        const url = request.url ?? '';
        const path = url.split('?')[0];
        const target = aliases.get(path);
        if (target) request.url = target + url.slice(path.length);
        next();
      });
    },
    generateBundle() {
      for (const [path, target] of aliases) {
        this.emitFile({
          type: 'asset',
          fileName: path.slice(1),
          source: readFileSync(join(publicDir, target)),
        });
      }
    },
  };
}
