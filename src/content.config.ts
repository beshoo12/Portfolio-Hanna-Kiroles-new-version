import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { categories } from './site.config.mjs';

const slugs = Object.keys(categories) as [string, ...string[]];

const articles = defineCollection({
  loader: glob({ pattern: '**/[^_]*.mdx', base: './src/content/articles' }),
  schema: z.object({
    title: z.string().min(10),
    excerpt: z.string().min(60).max(260),
    category: z.enum(slugs),
    tags: z.array(z.string()).min(1).max(5),
    publishedAt: z.coerce.date(),
    updatedAt: z.coerce.date().optional(),
    /** draft: hidden · published: live once publishedAt has passed · archived: removed from the site */
    status: z.enum(['draft', 'published', 'archived']).default('draft'),
    featured: z.boolean().default(false),
    /** Tie-breaker for articles sharing a date: the higher number is listed first. */
    order: z.number().default(0),
    /** The closing sentence, printed under «الخلاصة». */
    takeaway: z.string().min(30).max(240).optional(),
    /** Without the publication name: the template adds it. */
    seoTitle: z.string().max(54),
    seoDescription: z.string().min(70).max(165),
    primaryKeyword: z.string(),
    secondaryKeywords: z.array(z.string()).default([]),
    related: z.array(reference('articles')).min(1).max(4),
    /** Shown under the article. Add one for every factual claim that is not plain mathematics. */
    sources: z.array(z.object({ title: z.string(), url: z.url() })).default([]),
    canonical: z.url().optional(),
    noindex: z.boolean().default(false),
    printable: z.boolean().default(false),
  }),
});

export const collections = { articles };
