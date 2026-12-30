import { defineConfig } from 'astro/config';
import { unified } from '@astrojs/markdown-remark';
import mdx from '@astrojs/mdx';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import { rehypeTableWrap } from './scripts/rehype-table-wrap.mjs';
import { rehypeArithmetic } from './scripts/rehype-arithmetic.mjs';
import { SITE_URL } from './src/site.config.mjs';

export default defineConfig({
  site: SITE_URL,
  output: 'static',
  trailingSlash: 'always',
  // Most readers open one article from search: inline CSS saves them a blocking round trip.
  build: { inlineStylesheets: 'always' },
  compressHTML: true,
  markdown: {
    processor: unified({
      remarkPlugins: [remarkMath],
      // Formulas become static HTML + MathML at build time: no maths JavaScript in the browser.
      rehypePlugins: [[rehypeKatex, { strict: 'error', throwOnError: true }], rehypeTableWrap, rehypeArithmetic],
    }),
  },
  integrations: [mdx()],
  devToolbar: { enabled: false },
  vite: { build: { cssTarget: ['chrome111', 'edge111', 'firefox114', 'safari16.4', 'ios16.4'] } },
});
