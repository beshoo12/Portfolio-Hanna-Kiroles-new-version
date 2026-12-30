import { PAGE_SIZE, SITE_URL } from '../site.config.mjs';
import { articleUrl, categoryUrl, datesOf, getArticles, type Article } from '../lib/articles';

const latest = (list: Article[]) =>
  new Date(Math.max(...list.map((a) => datesOf(a).modified.getTime()))).toISOString().slice(0, 10);

export async function GET() {
  const all = await getArticles();
  const urls: { path: string; lastmod?: string }[] = [{ path: '/', lastmod: latest(all) }];
  const listing = (base: string, items: Article[]) => {
    for (let p = 1; p <= Math.ceil(items.length / PAGE_SIZE); p++) urls.push({ path: p === 1 ? base : `${base}page/${p}/`, lastmod: latest(items) });
  };
  listing('/blog/', all);
  for (const c of new Set(all.map((a) => a.data.category))) listing(categoryUrl(c), all.filter((a) => a.data.category === c));
  for (const a of all) if (!a.data.noindex && !a.data.canonical) urls.push({ path: articleUrl(a), lastmod: latest([a]) });
  for (const path of ['/accounting/', '/archive/', '/about/', '/contact/', '/privacy/', '/image-credits/']) urls.push({ path });

  const body = urls
    .map((u) => `  <url><loc>${new URL(u.path, SITE_URL).href}</loc>${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ''}</url>`)
    .join('\n');
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
}
