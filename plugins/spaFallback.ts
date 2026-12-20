import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { dirname, resolve } from 'node:path';
import type { Plugin, ResolvedConfig } from 'vite';
import { pageHtml, publicPages } from './pages';

/**
 * Emits `404.html` as a byte-for-byte copy of `index.html`.
 *
 * GitHub Pages serves static files only — it has no rewrite rule, so a hard
 * refresh on `/games/lantern` would 404 instead of reaching the client router.
 * Pages serves `404.html` for any unmatched path, so making it the app shell
 * turns that 404 into a normal client-side route resolution.
 *
 * The cost is that a genuinely missing path is served with HTTP 404 while
 * rendering our own not-found page — which is exactly the correct status, and
 * better than the soft-404 that a rewrite rule produces.
 *
 * Every public page (see `publicPages`) also gets its own file, `games.html`
 * for `/games` and so on, which Pages serves at the extensionless path with
 * HTTP 200 and that page's own title, description and preview image in the
 * head. Where the path is also a folder of assets (`/games/` holds key art),
 * `games/index.html` is written too, in case Pages prefers the folder.
 *
 * Built here rather than in the deploy workflow so `pnpm preview` behaves the
 * same as production.
 */
export function spaFallback(): Plugin {
  let config: ResolvedConfig;

  return {
    name: 'sgs-spa-fallback',
    apply: 'build',
    configResolved(resolved) {
      config = resolved;
    },
    closeBundle() {
      const outDir = resolve(config.root, config.build.outDir);
      const index = resolve(outDir, 'index.html');
      if (!existsSync(index)) {
        this.warn('index.html not found; skipped 404.html fallback');
        return;
      }
      copyFileSync(index, resolve(outDir, '404.html'));

      const shell = readFileSync(index, 'utf8');
      for (const page of publicPages()) {
        const html = pageHtml(shell, page);
        if (page.path === '/') {
          writeFileSync(index, html);
          continue;
        }
        const file = resolve(outDir, `.${page.path}.html`);
        mkdirSync(dirname(file), { recursive: true });
        writeFileSync(file, html);
        const folder = resolve(outDir, `.${page.path}`);
        if (existsSync(folder) && statSync(folder).isDirectory()) {
          writeFileSync(resolve(folder, 'index.html'), html);
        }
      }
    },
  };
}
