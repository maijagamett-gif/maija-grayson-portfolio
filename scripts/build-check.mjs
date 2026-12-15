import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const required = [
  'index.html', 'byu-adlab.html', 'videography.html', 'photography.html',
  'passion-project.html', 'about-me.html', 'log-book.html', 'studio.html',
  'sections.js', 'styles.css', 'content/seed-content.json',
  'public/media/adlab/duraflame/artboard-12.png',
  'public/media/adlab/duraflame/artboard-13.png',
  'public/media/adlab/duraflame/ambient.png',
  'public/media/adlab/duraflame/flower.png',
  'public/media/adlab/duraflame/transit.jpeg',
  'public/media/adlab/duraflame/digital.png',
  'public/media/adlab/duraflame/print-1.png',
  'public/media/adlab/duraflame/print-2.png',
  'public/media/adlab/chomps/print-1.png',
  'public/media/adlab/chomps/print-2.png',
  'public/media/adlab/chomps/print-3.png',
  'public/media/adlab/container-store/print-1.png',
  'public/media/adlab/container-store/print-2.png',
  'public/media/adlab/container-store/print-3.png',
  'public/media/passion-project/items/bag.png',
  'public/media/passion-project/people.png',
  'public/media/passion-project/items/ball-of-yarn.png',
  'public/media/passion-project/items/brown-hat.png',
  'public/media/passion-project/items/crochet-hook.png',
  'public/media/passion-project/items/purple-hat.png',
  'public/media/passion-project/items/red-hat.png',
  'public/media/passion-project/items/scarf.png',
  'public/media/passion-project/items/socks.png'
];
for (const file of required) await readFile(join(root, file));
JSON.parse(await readFile(join(root, 'content/seed-content.json'), 'utf8'));

const jsFiles = [
  'sections.js', 'lib/studio.js', 'lib/content-migrations.js', 'api/content.js', 'api/studio/content.js',
  'api/studio/login.js', 'api/studio/logout.js', 'api/studio/upload.js', 'api/studio/reorder.js'
];
for (const file of jsFiles) {
  const result = spawnSync(process.execPath, ['--check', join(root, file)], { encoding: 'utf8' });
  if (result.status !== 0) throw new Error(`${file}: ${result.stderr || result.stdout}`);
}

const html = await readFile(join(root, 'studio.html'), 'utf8');
const moduleScript = html.match(/<script type="module">([\s\S]*?)<\/script>/)?.[1];
if (!moduleScript) throw new Error('Studio module script was not found.');
const temp = await mkdtemp(join(tmpdir(), 'maija-build-'));
try {
  const path = join(temp, 'studio.mjs');
  await writeFile(path, moduleScript);
  const result = spawnSync(process.execPath, ['--check', path], { encoding: 'utf8' });
  if (result.status !== 0) throw new Error(`studio.html: ${result.stderr || result.stdout}`);
} finally {
  await rm(temp, { recursive: true, force: true });
}

console.log('Static site checks passed.');
