import { getCollection, type CollectionEntry } from 'astro:content';
import { categories, launchDate } from '../site.config.mjs';
import { photos } from './photos.mjs';

export type Article = CollectionEntry<'articles'>;
export type CategorySlug = keyof typeof categories;

/** Live articles, newest first. Set SHOW_DRAFTS=true to preview drafts and scheduled posts. */
export async function getArticles(): Promise<Article[]> {
  const showDrafts = process.env.SHOW_DRAFTS === 'true';
  const now = Date.now();
  const all = await getCollection('articles', ({ data }) => {
    if (data.status === 'archived') return false;
    return showDrafts || (data.status === 'published' && data.publishedAt.getTime() <= now);
  });
  return all.sort(
    (a, b) => b.data.publishedAt.getTime() - a.data.publishedAt.getTime() || b.data.order - a.data.order,
  );
}

export const articleUrl = (a: Article) => `/blog/${a.id}/`;
export const categoryUrl = (c: string) => `/category/${c}/`;
export const categoryOf = (a: Article) => categories[a.data.category as CategorySlug];
export const fieldOf = (a: Article) => categoryOf(a).field;
export const tagSlug = (tag: string) => tag.trim().replace(/\s+/g, '-');
export const tagUrl = (tag: string) => `/tag/${tagSlug(tag)}/`;
export const photoOf = (a: Article) => photos[a.id];
export const ogUrl = (a: Article) => `/og/${a.id}.png`;

/** MDX source reduced to readable words, for search. */
export function plainText(body = ''): string {
  return body
    .replace(/<svg[\s\S]*?<\/svg>/g, ' ')
    .replace(/\$\$[\s\S]*?\$\$/g, ' ')
    .replace(/\$[^$\n]*\$/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[#*_`|>{}=\\-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** The post's own first paragraph; its excerpt when that paragraph is a formula or very short. */
export function opening(a: Article): string {
  const first = (a.body ?? '').split(/\n\s*\n/).map((s) => s.trim()).find((s) => s && !/^(import|export)\s/.test(s)) ?? '';
  const plain = first.replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/\*\*?/g, '').replace(/\s+/g, ' ');
  return /^[#<$|\-\d]|\$/.test(first) || plain.length < 90 ? a.data.excerpt : plain;
}

export function countLabel(n: number): string {
  if (n === 1) return 'مقال واحد';
  if (n === 2) return 'مقالان';
  return n <= 10 ? `${n} مقالات` : `${n} مقالًا`;
}

const dateFormat = new Intl.DateTimeFormat('ar-KW-u-nu-latn-ca-gregory', { dateStyle: 'long', timeZone: 'UTC' });
export const formatDate = (d: Date) => dateFormat.format(d);

/** A day as a moment, counted in Kuwait time: the start of that day there. */
export const moment = (d: Date) => `${isoDay(d)}T00:00:00+03:00`;
export const isoDay = (d: Date) => d.toISOString().slice(0, 10);

/**
 * Three different days. `added`: the article entered the blog. `published`: readers could open it, never before the launch.
 * `modified`: its last real revision.
 */
export function datesOf(a: Article) {
  const added = a.data.publishedAt;
  const published = launchDate > added ? launchDate : added;
  const revised = a.data.updatedAt ?? added;
  return { added, published, modified: revised > published ? revised : published };
}

let varied: Promise<boolean> | undefined;
/** A date beside every title says something only when the dates differ. */
export const variedDates = () => (varied ??= getArticles().then((all) => new Set(all.map((a) => isoDay(a.data.publishedAt))).size > 1));
