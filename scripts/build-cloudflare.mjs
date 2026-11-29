import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const output = resolve(root, 'dist');

const required = [
  'index.html',
  'src/style.css',
  'src/generated/main.js',
  'src/assets/github.svg',
  '_headers',
  'robots.txt',
  'sitemap.xml',
];

for (const relativePath of required) {
  try {
    await readFile(resolve(root, relativePath));
  } catch {
    throw new Error(`Missing required Pages build input: ${relativePath}`);
  }
}

await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
await mkdir(resolve(output, 'src/generated'), { recursive: true });
await mkdir(resolve(output, 'src/assets'), { recursive: true });
await Promise.all([
  cp(resolve(root, 'index.html'), resolve(output, 'index.html')),
  cp(resolve(root, 'src/style.css'), resolve(output, 'src/style.css')),
  cp(resolve(root, 'src/generated/main.js'), resolve(output, 'src/generated/main.js')),
  cp(resolve(root, 'src/assets'), resolve(output, 'src/assets'), { recursive: true }),
  cp(resolve(root, '_headers'), resolve(output, '_headers')),
  cp(resolve(root, 'robots.txt'), resolve(output, 'robots.txt')),
  cp(resolve(root, 'sitemap.xml'), resolve(output, 'sitemap.xml')),
]);

const builtHtml = await readFile(resolve(output, 'index.html'), 'utf8');
for (const assetPath of ['/src/style.css', '/src/generated/main.js']) {
  if (!builtHtml.includes(assetPath)) {
    throw new Error(`The production HTML does not reference ${assetPath}`);
  }
}

process.stdout.write('Cloudflare Pages output created in dist/ (separate HTML, CSS, JavaScript and SVG assets)\n');
