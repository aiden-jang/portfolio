import { defineConfig, type Connect, type PreviewServer, type ViteDevServer } from 'vite';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { casePreviews } from './scripts/case-previews';
import { projectPages } from './scripts/project-pages';
import { garagePreload } from './scripts/garage-preload';
import { publicAliases } from './scripts/public-aliases';
import { portfolioIcons } from './scripts/portfolio-icons';

function servePageAliases(server: ViteDevServer | PreviewServer) {
  const pageAliases: Connect.NextHandleFunction = (request, response, next) => {
    const url = new URL(request.url ?? '/', 'http://localhost');
    if (['/classic', '/classic/', '/classic/index.html'].includes(url.pathname)) {
      response.writeHead(308, { Location: '/' + url.search }).end();
      return;
    }
    if (/^\/work\/?$/.test(url.pathname) && url.searchParams.get('story') === 'dinner') {
      request.url = '/work/dinner/index.html' + url.search;
    }
    next();
  };
  server.middlewares.use(pageAliases);
}

export default defineConfig({
  base: './',
  plugins: [
    react(),
    tailwindcss(),
    casePreviews(),
    projectPages(),
    portfolioIcons(),
    publicAliases(),
    garagePreload(),
    {
      name: 'signal-page-transitions',
      transformIndexHtml(_html, { path }) {
        if (path !== '/index.html' && !path.startsWith('/work/') && !path.startsWith('/garage/'))
          return;
        // Chromium can decide whether to animate before an external stylesheet arrives.
        const css = readFileSync(new URL('./src/ui/page-transition.css', import.meta.url), 'utf8');
        return [{ tag: 'style', children: css, injectTo: 'head-prepend' }];
      },
    },
    {
      name: 'page-aliases',
      configureServer: servePageAliases,
      configurePreviewServer: servePageAliases,
    },
  ],
  build: {
    target: 'es2022',
    sourcemap: true,
    rollupOptions: {
      input: {
        portfolio: resolve(__dirname, 'index.html'),
        garage: resolve(__dirname, 'garage/index.html'),
        saved: resolve(__dirname, 'saved/index.html'),
        signal: resolve(__dirname, 'signal/index.html'),
        cases: resolve(__dirname, 'case-template.html'),
        personal: resolve(__dirname, 'personal-template.html'),
        studio: resolve(__dirname, 'work/studio/index.html'),
        work: resolve(__dirname, 'work/index.html'),
        meanwhile: resolve(__dirname, 'work/meanwhile/index.html'),
        iodine: resolve(__dirname, 'work/iodine/index.html'),
        'request-batching': resolve(__dirname, 'work/request-batching/index.html'),
        dinner: resolve(__dirname, 'work/dinner/index.html'),
      },
    },
  },
  server: { port: 5173, open: true },
});
