import { fileURLToPath } from 'node:url';
import type { Plugin } from 'vite';

// Fetching the entry as data keeps the Garage's React and WebGL setup off the homepage.
export function garagePreload(): Plugin {
  return {
    name: 'garage-preload',
    apply: 'build',
    enforce: 'post',
    buildStart() {
      // Retry Garage imports the built URL directly, so its public export must keep its name.
      this.emitFile({
        type: 'chunk',
        id: fileURLToPath(new URL('../src/garageStudio/GarageStudio.tsx', import.meta.url)),
        name: 'GarageStudio',
        preserveSignature: 'allow-extension',
      });
    },
    generateBundle(_, bundle) {
      const common = new Set<string>();
      const finishes: Record<string, string> = {};
      function include(file: string) {
        if (common.has(file)) return;
        const chunk = bundle[file];
        if (!chunk || chunk.type !== 'chunk') return;
        common.add(file);
        for (const css of chunk.viteMetadata?.importedCss ?? []) common.add(css);
        for (const dependency of chunk.imports) include(dependency);
      }
      for (const item of Object.values(bundle)) {
        if (item.type !== 'chunk') continue;
        if (['garage', 'Scene', 'Effects', 'garageMaterials'].includes(item.name))
          include(item.fileName);
        const match = item.facadeModuleId?.match(/studio\/occlusion\/(\d+)\.json/);
        if (match) finishes[match[1]] = item.fileName;
      }
      this.emitFile({
        type: 'asset',
        fileName: 'garage/preload.json',
        source: JSON.stringify({ common: [...common], finishes }),
      });
    },
  };
}
