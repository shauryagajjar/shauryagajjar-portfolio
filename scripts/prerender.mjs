// Injects a server-rendered snapshot of the app into dist/index.html so the
// deployed HTML contains the real content (name, projects, milestones, links)
// instead of an empty <div id="root">. Runs after `vite build`.
import { build } from 'esbuild';
import fs from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const outDir = path.join(root, '.prerender');
const entryOut = path.join(outDir, 'entry.cjs');
const indexPath = path.join(root, 'dist', 'index.html');
const marker = '<div id="root"></div>';

await build({
  entryPoints: [path.join(root, 'scripts', 'prerender-entry.tsx')],
  outfile: entryOut,
  bundle: true,
  format: 'cjs',
  platform: 'node',
  jsx: 'automatic',
  loader: { '.css': 'empty', '.svg': 'empty' },
  external: ['react', 'react-dom', 'react-dom/server', 'react/jsx-runtime'],
  logLevel: 'warning',
});

const { createRequire } = await import('node:module');
const { render } = createRequire(import.meta.url)(entryOut);
const appHtml = render();

if (!appHtml || appHtml.length < 500) {
  throw new Error(`Prerender produced no usable markup (${appHtml ? appHtml.length : 0} chars)`);
}

const doc = await fs.readFile(indexPath, 'utf8');
if (!doc.includes(marker)) {
  throw new Error('dist/index.html has no empty <div id="root"></div> to fill');
}

const prerendered = doc.replace(marker, () => `<div id="root">${appHtml}</div>`);
await fs.writeFile(indexPath, prerendered);
await fs.rm(outDir, { recursive: true, force: true });

console.log(
  `prerender: injected ${appHtml.length} chars of markup (index.html ${doc.length} -> ${prerendered.length} bytes)`
);
