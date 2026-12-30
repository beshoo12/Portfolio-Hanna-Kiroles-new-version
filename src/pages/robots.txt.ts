import { SITE_URL } from '../site.config.mjs';
export const GET = () => new Response(`User-agent: *\nAllow: /\n\nSitemap: ${new URL('/sitemap.xml', SITE_URL).href}\n`);
