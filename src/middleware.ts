import { defineMiddleware } from 'astro:middleware';

/**
 * Safari leaves links out of the Tab order unless the reader changes a system setting.
 * An explicit tabindex puts them back, in document order, and changes nothing in other browsers.
 */
export const onRequest = defineMiddleware(async (_, next) => {
  const res = await next();
  if (!res.headers.get('content-type')?.includes('text/html')) return res;
  const html = (await res.text()).replace(/<(a|summary)(?=[\s>])(?![^>]*\stabindex=)/g, '<$1 tabindex="0"');
  return new Response(html, { status: res.status, headers: res.headers });
});
