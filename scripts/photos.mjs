// Crops and compresses the licensed source pictures: npm run photos -- <folder with {slug}.* originals>
// Credits and captions live in src/lib/photos.mjs. Only add a picture whose licence allows reuse.
import { mkdir, readdir } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { photos } from '../src/lib/photos.mjs';

const from = process.argv[2];
if (!from) throw new Error('Give the folder that holds the original pictures.');
await mkdir('public/photos', { recursive: true });
const files = await readdir(from);
await Promise.all(Object.entries(photos).map(async ([slug, p]) => {
  const file = files.find((f) => path.parse(f).name === slug);
  if (!file) return console.log(`no source for ${slug}, kept as it is`);
  const { width, height } = await sharp(path.join(from, file)).metadata();
  // `focus` is how far down (0 to 1) the crop sits when the picture is taller than the frame.
  const h = Math.min(height, Math.round((width * p.height) / 1200)), w = Math.min(width, Math.round((height * 1200) / p.height));
  const area = { left: Math.round((width - w) / 2), top: Math.round((height - h) * (p.focus ?? 0.5)), width: w, height: h };
  for (const size of [600, 800, 1200]) {
    await sharp(path.join(from, file)).extract(area).flatten({ background: '#f3eee5' }).resize(size, Math.round((size * p.height) / 1200)).webp({ quality: size === 600 ? 72 : 76 }).toFile(`public/photos/${slug}-${size}.webp`);
  }
}));
console.log(`${Object.keys(photos).length} pictures`);
