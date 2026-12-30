import { SITE_URL, site } from '../site.config.mjs';
import { articleUrl, categoryOf, datesOf, moment, ogUrl, photoOf, type Article } from './articles';

/* The publication itself is the publisher and the author. It names no person and claims no legal body, address or credential. */
const abs = (path: string) => new URL(path, SITE_URL).href;
const siteId = abs('/#website');
const blogId = abs('/#blog');
const publisherId = abs('/#publisher');
const byPublisher = { '@type': 'Organization', '@id': publisherId, name: site.name, url: abs('/') };

export const publisher = {
  ...byPublisher, alternateName: site.nameEn,
  logo: { '@type': 'ImageObject', url: abs('/apple-touch-icon.png'), width: 180, height: 180 },
};

export const website = {
  '@type': 'WebSite', '@id': siteId, url: abs('/'), name: site.name, alternateName: site.nameEn, description: site.description, inLanguage: 'ar', publisher: { '@id': publisherId },
};

export const blog = {
  '@type': 'Blog', '@id': blogId, url: abs('/'), name: site.name, alternateName: site.nameEn, description: site.description, inLanguage: 'ar', isPartOf: { '@id': siteId }, publisher: { '@id': publisherId },
};

export type Crumb = { label: string; href: string };

export const breadcrumbs = (items: Crumb[], path: string) => ({
  '@type': 'BreadcrumbList', '@id': abs(`${path}#breadcrumbs`),
  itemListElement: items.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.label, item: abs(c.href) })),
});

export const webPage = (type: string, path: string, name: string, description: string, crumbs: boolean) => ({
  '@type': type, '@id': abs(`${path}#webpage`), url: abs(path), name, description, inLanguage: 'ar', isPartOf: { '@id': siteId },
  ...(crumbs ? { breadcrumb: { '@id': abs(`${path}#breadcrumbs`) } } : {}),
});

/** The photograph of an article with its licence, as shown under the picture. */
const photoObject = (a: Article) => {
  const p = photoOf(a);
  const url = abs(`/photos/${a.id}-1200.webp`);
  return {
    '@type': 'ImageObject', url, contentUrl: url, width: 1200, height: p.height, caption: p.caption,
    creditText: p.creator || p.title, acquireLicensePage: p.page, ...(p.licenseUrl ? { license: p.licenseUrl } : {}),
  };
};

export const blogPosting = (a: Article) => ({
  '@type': 'BlogPosting',
  '@id': abs(`${articleUrl(a)}#article`),
  mainEntityOfPage: { '@id': abs(`${articleUrl(a)}#webpage`) },
  headline: a.data.title,
  description: a.data.seoDescription,
  image: [{ '@type': 'ImageObject', url: abs(ogUrl(a)), width: 1200, height: 630 }, ...(photoOf(a) ? [photoObject(a)] : [])],
  dateCreated: moment(datesOf(a).added),
  datePublished: moment(datesOf(a).published),
  // Stated only after a real revision; a date equal to the publication date would say nothing.
  ...(datesOf(a).modified > datesOf(a).published && { dateModified: moment(datesOf(a).modified) }),
  author: byPublisher,
  publisher: { '@id': publisherId },
  isPartOf: { '@id': blogId },
  articleSection: categoryOf(a).label,
  keywords: a.data.tags.join('، '),
  inLanguage: 'ar',
  ...(a.data.sources.length ? { citation: a.data.sources.map((s) => s.url) } : {}),
});

export const graph = (...nodes: object[]) => JSON.stringify({ '@context': 'https://schema.org', '@graph': nodes }).replace(/</g, '\\u003c');
