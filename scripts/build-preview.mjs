import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const indexPath = resolve(root, 'index.html');
const cssPath = resolve(root, 'src/style.css');
const jsPath = resolve(root, 'src/generated/main.js');
const previewPath = resolve(root, 'preview.html');
const deployDirectory = resolve(root, 'deploy');
const deployPath = resolve(deployDirectory, 'index.html');

const [index, css, js] = await Promise.all([
  readFile(indexPath, 'utf8'),
  readFile(cssPath, 'utf8'),
  readFile(jsPath, 'utf8'),
]);

const preview = index
  .replace(/<link\s+(?:rel="stylesheet"\s+href="\/src\/style\.css"|href="\/src\/style\.css"\s+rel="stylesheet")\s*\/?>/i, `<style>\n${css}\n</style>`)
  .replace(/<script\s+(?:type="module"\s+src="\/src\/generated\/main\.js"|src="\/src\/generated\/main\.js"\s+type="module")\s*>\s*<\/script>/i, `<script>\n${js}\n</script>`);

if (preview === index) {
  throw new Error('Could not inline both stylesheet and script; check index.html asset references.');
}

if (preview.includes('href="/src/style.css"') || preview.includes('src="/src/generated/main.js"')) {
  throw new Error('A local asset reference remains in preview.html.');
}

await mkdir(deployDirectory, { recursive: true });
await Promise.all([
  writeFile(previewPath, preview),
  writeFile(deployPath, preview),
]);
process.stdout.write('Generated preview.html and deploy/index.html from the same HTML, CSS and JavaScript source\n');
