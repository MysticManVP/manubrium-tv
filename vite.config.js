import { defineConfig } from 'vite';
import preact from '@preact/preset-vite';
import { existsSync, readFileSync } from 'node:fs';

// Two local, git-ignored files hold personal things: the TV's Developer Mode session token (for self-renewal)
// and defaults such as your server address. The token goes only into the build for your own TV (npm run tv).
// A plain `npm run build` contains neither, so that is the one to share.
const personal = (mode) => mode === 'tv' || mode === 'development';
const localConfig = (mode) => (personal(mode) && existsSync('.local-config.json') ? JSON.parse(readFileSync('.local-config.json', 'utf8')) : {});
const devToken = (mode) => (mode === 'tv' && existsSync('.devmode-token') ? readFileSync('.devmode-token', 'utf8').trim() : '');

// webOS loads apps from file://, where module scripts can be blocked.
// Ship one classic, deferred script instead.
const classicScript = {
  name: 'classic-script',
  apply: 'build',
  enforce: 'post',
  transformIndexHtml(html) {
    return html
      .replace(/<script type="module" crossorigin src="([^"]+)"><\/script>/, '<script defer src="$1"></script>')
      .replace(/ crossorigin/g, '');
  },
};

export default defineConfig(({ mode }) => ({
  define: {
    __DEVMODE_TOKEN__: JSON.stringify(devToken(mode)),
    __DEFAULT_SERVER__: JSON.stringify(localConfig(mode).defaultServer || ''),
  },
  base: './',
  plugins: [preact(), classicScript],
  server: { port: 5190, strictPort: true },
  build: {
    outDir: 'dist',
    target: 'chrome87', // webOS 22+; this TV runs webOS 25
    cssCodeSplit: false,
    modulePreload: false,
    assetsInlineLimit: 0,
    rollupOptions: { output: { format: 'iife', inlineDynamicImports: true } },
  },
}));
