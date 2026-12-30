// Draws the social images, the icons and the grain of the dark surfaces, all in the blog's own colours and face.
// Run after changing the name or a title: npm run art      (npm run art -- slug  draws one article)
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import sharp from 'sharp';
import { site } from '../src/site.config.mjs';

const W = 1200, H = 630;
const IV = '#f3eee5', CH = '#efc3a4', CO = '#e4a27d';
// One sky, seen at different hours. Each is a base plus overlapping fields of light: [colour, x%, y%, radius%, opacity].
const SKY = {
  night: ['#101426', '#172d43', [['#294653', 14, 6, 70, 0.8], ['#49304f', 98, 80, 65, 0.8]]],
  dusk: ['#172d43', '#49304f', [['#294653', 5, 0, 70, 0.9], ['#e4a27d', 92, 118, 52, 0.38]]],
  ember: ['#3b2a47', '#172d43', [['#49304f', 95, 0, 65, 0.95], ['#e4a27d', 8, 116, 55, 0.36]]],
  deep: ['#172d43', '#294653', [['#3f6b78', 82, 96, 60, 0.6], ['#101426', 92, 0, 65, 0.8]]],
};
const sky = (name, w = W, h = H) => {
  const [a, b, fields] = SKY[name];
  return `<defs><linearGradient id="b" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>
<radialGradient id="g"><stop stop-color="${CH}" stop-opacity=".9"/><stop offset=".25" stop-color="${CO}" stop-opacity=".4"/><stop offset="1" stop-color="${CO}" stop-opacity="0"/></radialGradient>
${fields.map(([c, , , , o], i) => `<radialGradient id="f${i}"><stop stop-color="${c}" stop-opacity="${o}"/><stop offset=".5" stop-color="${c}" stop-opacity="${o * 0.45}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`).join('')}</defs>
<rect width="${w}" height="${h}" fill="url(#b)"/>${fields.map(([, x, y, r], i) => `<circle cx="${(x * w) / 100}" cy="${(y * h) / 100}" r="${(r * w) / 100}" fill="url(#f${i})"/>`).join('')}`;
};

const only = process.argv[2];
await mkdir('public/art', { recursive: true });
await mkdir('public/og', { recursive: true });

// Fine grain hides the banding that long gradients show on phones.
const noise = async (w, h, a) => sharp(Buffer.from(Uint8Array.from({ length: w * h * 4 }, (_, i) => (i % 4 === 3 ? Math.floor(Math.random() * a * 2) : 0))), { raw: { width: w, height: h, channels: 4 } }).png().toBuffer();
if (!only) await writeFile('public/art/grain.webp', await sharp(await noise(160, 160, 7)).webp({ lossless: true }).toBuffer());

// Social images: the article title set in the site's own face, on the same sky.
const FONT = 'scripts/fonts/display.ttf';
const words = (text, size, width, color) => sharp({ text: { text: `<span foreground="${color}">${text.replaceAll('&', '&amp;')}</span>`, font: `AME Display ${size}`, fontfile: FONT, width, align: 'left', rgba: true, dpi: 72, spacing: Math.round(size * 0.12) } }).png().toBuffer({ resolveWithObject: true });
const markEn = await words(site.nameEn, 24, 600, CO);
const mark = await words(site.name, 30, 600, IV);
const og = async (file, title, i, big = false) => {
  const ground = ['dusk', 'night', 'ember', 'deep'][i % 4];
  let t = await words(title, big ? 92 : 52, 740, IV);
  if (t.info.height > 330) t = await words(title, 42, 740, IV);
  await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630" width="1200" height="630">${sky(ground, 1200, 630)}<path d="M84 128H1116M330 128V546" stroke="${IV}" stroke-opacity=".28" stroke-width="2"/></svg>`))
    .composite([{ input: t.data, left: 1200 - 84 - t.info.width, top: big ? 200 : Math.round(310 - t.info.height / 2) }, ...(big ? [] : [{ input: mark.data, left: 1200 - 84 - mark.info.width, top: 56 }]), { input: markEn.data, left: big ? 1200 - 84 - markEn.info.width : 84, top: big ? 372 : 64 }])
    .png({ palette: true, colours: 200, effort: 7 }).toFile(file);
};
const files = (await readdir('src/content/articles')).filter((f) => f.endsWith('.mdx') && !f.startsWith('_') && (!only || f === `${only}.mdx`));
const jobs = await Promise.all(files.map(async (f, i) => [f.slice(0, -4), JSON.parse((await readFile(`src/content/articles/${f}`, 'utf8')).match(/^title: (".*")\r?$/m)[1]), i]));
for (let i = 0; i < jobs.length; i += 8) await Promise.all(jobs.slice(i, i + 8).map(([slug, title, n]) => og(`public/og/${slug}.png`, title, n)));
if (only) process.exit();
await og('public/og/default.png', site.name, 0, true);

// Icon: a T-account, the first drawing every accounting student makes.
const icon = await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">${sky('dusk', 512, 512)}<path d="M112 164H400M256 164V404" stroke="${IV}" stroke-width="34" stroke-linecap="round"/><path d="M322 246H396M322 318H372" stroke="${CO}" stroke-width="26" stroke-linecap="round"/><path d="M116 246H190" stroke="${IV}" stroke-opacity=".55" stroke-width="26" stroke-linecap="round"/></svg>`)).png().toBuffer();
await sharp(icon).resize(180).png().toFile('public/apple-touch-icon.png');
await sharp(icon).resize(96).png({ palette: true }).toFile('public/favicon.png');
console.log(`${jobs.length + 1} social images, icons and grain`);
