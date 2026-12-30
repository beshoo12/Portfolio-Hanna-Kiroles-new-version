import rss from '@astrojs/rss';
import { SITE_URL, site } from '../site.config.mjs';
import { articleUrl, categoryOf, datesOf, getArticles, moment } from '../lib/articles';
export const GET = async () =>
  rss({
    title: site.name,
    description: site.description,
    site: SITE_URL,
    customData: '<language>ar</language>',
    items: (await getArticles()).map((a) => ({
      title: a.data.title, description: a.data.excerpt, link: articleUrl(a), pubDate: new Date(moment(datesOf(a).published)), categories: [categoryOf(a).label, ...a.data.tags],
    })),
  });
