# Accounting Made Easy | المحاسبة ببساطة

Independent Arabic publication on accounting, supported by mathematics. Static HTML built with [Astro](https://astro.build). No server, database or CMS.

The publication names no person: no name, photo or biography belongs in the content, metadata, images or file names. The only contact detail is the approved WhatsApp number, set once in `src/site.config.mjs`.

Live at https://www.math-teacher-kw.com. A push to `main` publishes to production through Vercel; a push to any other branch makes a preview.

## Run it

```
npm ci
npm run dev          # http://localhost:4321, live reload
npm run build        # production files in dist/
npm run preview      # serve dist/
npm run check        # type and template errors
npm run check:maths  # recompute the figures in the articles
npm run lint         # ESLint
npm run verify       # after a build: links, metadata, schema, sitemap, images, anonymity
npm run art          # redraw social images, icons and the texture
npm run photos -- <folder>  # crop and compress new photographs into public/photos/
```

Needs Node 26.

## Where things are

| Path | What |
|---|---|
| `src/site.config.mjs` | Name, menu, categories, WhatsApp number and messages, integrations |
| `src/content/articles/*.mdx` | One file per article; the file name is the URL |
| `src/components/Navbar.astro`, `Sidebar.astro` | The bar at the top; the sections and reading suggestions |
| `src/lib/sequence.ts` | The learning order of the accounting articles |
| `src/lib/photos.mjs` | Photographs: description, caption, author, licence and source page |
| `eslint.config.mjs`, `vercel.json` | Lint rules; redirects and headers for Vercel |
| `src/components/mdx/` | Formula box, worked example, exercise, T-accounts, journal entries, GPA calculator |
| `src/styles/global.css`, `article.css` | Design tokens and shared styles; reading layout |
| `scripts/art.mjs` | Draws the social images and the icons |
| `scripts/calculations.txt` | Calculations recorded from the articles, for `check:maths` |
| `docs/` | Writing guide, design and picture licences, `production/` for the SEO checklist |

To rename the publication, change `site.name` and `site.nameEn` in `src/site.config.mjs`, revise the definition on the homepage and the about page, then run `npm run art`.

Start with [docs/writing-an-article.md](docs/writing-an-article.md).
