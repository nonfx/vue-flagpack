import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { circleCrop } from '../dist/esm/circleCrop.js';

const root = fileURLToPath(new URL('../', import.meta.url));
const output = join(root, 'dist/circles');
await mkdir(output, { recursive: true });

// Custom flags take precedence over core artwork, as in the component build.
const countries = JSON.parse(await readFile(join(root, 'src/countryCodeList.json'), 'utf8'));
const core = join(root, 'node_modules/flagpack-core/lib/flags/l');
const canonical = new Set(countries.map(country => country.alpha2 + '.svg'));
const sources = new Map((await readdir(core))
  .filter(file => canonical.has(file))
  .map(file => [file, join(core, file)]));
const custom = join(root, 'src/custom-flag');
for (const file of await readdir(custom)) {
  if (file.endsWith('.svg')) sources.set(file, join(custom, file));
}

for (const [file, path] of sources) {
  const svg = await readFile(path, 'utf8');
  const rootTag = /<svg\b([^>]*)>([\s\S]*)<\/svg>/i.exec(svg);
  if (!rootTag) throw new Error('Missing SVG root in ' + file);
  const attributes = circleCrop(rootTag[1], file.slice(0, -4));
  const viewBox = /viewBox="([^"]+)"/.exec(attributes)?.[1];
  if (!viewBox) throw new Error('Missing viewBox in ' + file);
  const [left, top, size] = viewBox.split(/\s+/).map(Number);
  const circle = 'cx="' + (left + size / 2) + '" cy="' + (top + size / 2) + '" r="' + size / 2 + '"';
  const clip = '<clipPath id="flagpack-circle"><circle ' + circle + '/></clipPath>';
  const rim = '<circle ' + circle + ' fill="none" stroke="black" stroke-opacity=".5" stroke-width="2" vector-effect="non-scaling-stroke" style="mix-blend-mode:overlay"/>';
  const scalableRoot = attributes.replace(/\s(?:width|height)="[^"]*"/g, '');
  await writeFile(join(output, file), '<svg' + scalableRoot + '><defs>' + clip + '</defs><g clip-path="url(#flagpack-circle)">' + rootTag[2] + rim + '</g></svg>\n');
}
