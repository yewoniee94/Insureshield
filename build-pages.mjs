import { cp, mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
const output = path.join(root, '_site');
const base = '/Insureshield';
await mkdir(output, { recursive: true });
for (const name of ['assets', 'hero-options']) {
  await cp(path.join(root, name), path.join(output, name), { recursive: true });
}

async function rewrite(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const file = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      await rewrite(file);
    } else if (/\.(js|css)$/.test(entry.name)) {
      const source = await readFile(file, 'utf8');
      const result = source
        .replaceAll('/assets/', `${base}/assets/`)
        .replaceAll('/hero-options/', `${base}/hero-options/`)
        .replaceAll('return`/`+e', `return\`${base}/\`+e`);
      await writeFile(file, result);
    }
  }
}
await rewrite(output);
const html = (await readFile(path.join(root, 'index.html'), 'utf8'))
  .replaceAll('/assets/', `${base}/assets/`)
  .replaceAll('/hero-options/', `${base}/hero-options/`)
  .replace('content="index, follow"', 'content="noindex, nofollow"');
await writeFile(path.join(output, 'index.html'), html);
await mkdir(path.join(output, 'us', 'en'), { recursive: true });
await writeFile(path.join(output, 'us', 'en', 'shipping-insurance.html'), html);
await writeFile(path.join(output, '.nojekyll'), '');
console.log(`Built GitHub Pages preview at ${output}`);
