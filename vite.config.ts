import { defineConfig, type Connect, type PreviewServer, type ViteDevServer } from 'vite';
import { resolve } from 'node:path';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { casePreviews } from './scripts/case-previews';
import { portfolioIcons } from './scripts/portfolio-icons';

function serveDinnerAlias(server: ViteDevServer | PreviewServer) {
  const legacyDinner: Connect.NextHandleFunction = (request, _response, next) => {
    const url = new URL(request.url ?? '/', 'http://localhost');
    if (/^\/work\/?$/.test(url.pathname) && url.searchParams.get('story') === 'dinner') {
      request.url = '/work/dinner/index.html' + url.search;
    }
    next();
  };
  server.middlewares.use(legacyDinner);
}

export default defineConfig({
  base: './',
  plugins: [
    react(),
    tailwindcss(),
    casePreviews(),
    portfolioIcons(),
    {
      name: 'dinner-link-alias',
      configureServer: serveDinnerAlias,
      configurePreviewServer: serveDinnerAlias,
    },
  ],
  resolve: {
    alias: { '@': resolve(__dirname, 'src') },
  },
  build: {
    target: 'es2022',
    sourcemap: true,
    rollupOptions: {
      input: {
        portfolio: resolve(__dirname, 'index.html'),
        cases: resolve(__dirname, 'case-template.html'),
        personal: resolve(__dirname, 'personal-template.html'),
        studio: resolve(__dirname, 'work/studio/index.html'),
        work: resolve(__dirname, 'work/index.html'),
        dinner: resolve(__dirname, 'work/dinner/index.html'),
      },
    },
  },
  server: { port: 5173, open: true },
});
