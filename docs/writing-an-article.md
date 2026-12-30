# Writing an article

1. Create `src/content/articles/<slug>.mdx`. The slug is the permanent URL: short, English, hyphenated.
2. Fill in the header below. The build stops with a clear message if a field is missing or too long.
3. Run `npm run art` to make its social image. Add a photograph only if a real one belongs to the subject and its licence allows reuse (see "Photograph" below). Many articles have none, on purpose.
4. Set `status: published` when it has been reviewed, then run `npm run check:maths`, `npm run build` and `npm run verify`.

```yaml
---
title: "العنوان الذي يراه القارئ"
excerpt: "جملة أو جملتان، من 60 إلى 260 حرفًا"
category: financial-accounting   # accounting-principles | financial-accounting | financial-analysis | cost-management
                                 # mathematics | statistics | exam-prep | guides
tags: ["الجبر"]          # reuse existing tags; a tag needs at least two articles
publishedAt: 2027-01-15 # the true day it is added, never before 2026-12-28; a future date schedules it: it appears at the first build after that date
updatedAt: 2027-02-01   # optional; the true day of a real correction. verify rejects a day that has not come yet
status: draft           # draft | published | archived
featured: false         # the newest featured article leads the homepage; choose one with a photograph
order: 0                # tie-breaker for articles with the same date
takeaway: "جملة الختام: ما الذي يبقى مع القارئ؟ من 30 إلى 240 حرفًا"
seoTitle: "حتى 54 حرفًا، بلا اسم الموقع"
seoDescription: "من 70 إلى 165 حرفًا"
primaryKeyword: "..."
secondaryKeywords: ["..."]
related: ["linear-equations"]
sources:                # only pages you opened and that support the text
  - title: "اسم المصدر"
    url: "https://..."
printable: false        # adds a print button
noindex: false
---
```

See drafts and scheduled articles locally: in PowerShell, `$env:SHOW_DRAFTS='true'; npm run dev`.

## Building blocks

No imports needed. Leave a blank line after an opening tag and before a closing tag.

```mdx
Inline $x^2$, and a displayed formula:

$$
x = \frac{-b \pm \sqrt{b^2 - 4ac}}{2a}
$$

<Formula caption="..."> … </Formula>
<Words>الأصول = الالتزامات + حقوق الملكية</Words>
<Words>القسط = <Frac top="التكلفة" bottom="العمر" /></Words>
<Example title="مثال 1"> … </Example>
<Note type="note | tip | warning | definition" title="..."> … </Note>
<Exercise n={1}> … <Solution> … </Solution> </Exercise>
<Figure caption="..."> an inline svg </Figure>
<Journal entries={[{ debit: [['النقدية', 500]], credit: [['العملاء', 500]], memo: '...' }]} />
<TAccounts accounts={[{ name: 'النقدية', debit: [['رصيد', 500]], credit: [], balance: 'مدين 500' }]} />
```

- `<Journal>` refuses to build if debits and credits differ.
- Put each `$$` on its own line; on one line the formula is treated as inline text.
- Do not put Arabic inside `$…$`; use `<Words>`.
- In Arabic sentences, type sums with spaces around the signs (`500 + 200 = 700`); they are set left-to-right automatically.

## Adding a category

Add it to `categories` in `src/site.config.mjs`: address, `field` (`accounting` or `mathematics`), label, title, description. Its page, sitemap entry and archive filter appear by themselves. Create one only when at least five articles belong to it. It appears in the sidebar by itself. The bar at the top keeps its seven links. If you rename an address, add a permanent redirect to `vercel.json`.

An accounting article also needs its place in the learning order at the list in `src/lib/sequence.ts`, which also tells the sidebar what comes next. Without it, the article goes to the end of its section.

## Search details

- `primaryKeyword`: one phrase no other article uses. Check it in `docs/private/FINAL-CONTENT-INVENTORY.md` (on the owner's computer). Never invent a volume.
- `seoTitle`: the phrase plus what is different about the page. The site name is added automatically.
- `seoDescription`: what the reader will find, in one sentence.
- Mention Kuwait only when the content is about Kuwait.
- The canonical address, sitemap, RSS, social card and structured data are made automatically.

## Pictures

- **Social image:** `npm run art` makes one for every article.
- **Photograph:** public domain, CC0, CC BY or CC BY-SA only, for example from Wikimedia Commons. Appearing in Google Images is not permission. Add description, caption, author, licence and source page to `src/lib/photos.mjs`, save the original as `<slug>.jpg` in a folder, then `npm run photos -- <folder>`. The credit under the picture and on `/image-credits/` is automatic. Avoid pictures that only make a metaphor, and pictures with readable phone numbers or people who can be recognised.
- **Diagram in the text:** an inline SVG inside `<Figure>`, `viewBox="0 0 640 …"`, with `role="img"` and an Arabic `aria-label`. In Arabic, `text-anchor="start"` extends to the left. Use `direction="ltr"` for signs such as ±.
- A photograph needs a clear licence, and no person who could identify the owner.

## Links between articles

Write `[النص](/blog/slug/)`. Aim for two or three links where the reader needs them, and fill `related` with one to four slugs. `npm run verify` fails on a broken link or an article nothing points to.

## WhatsApp

Nothing to add in the article. `src/lib/whatsapp.ts` builds the link. The topic is the title up to its colon, so start a title with the topic's name:

| Page | Message |
|---|---|
| Homepage, general pages, footer | مرحبًا، أود الاستفسار عن أحد الموضوعات التعليمية المنشورة في مدونة المحاسبة ببساطة. |
| Section | مرحبًا، أود الاستفسار عن أحد موضوعات قسم «القسم» في مدونة المحاسبة ببساطة. |
| Article | مرحبًا، أود الاستفسار عن موضوع «الموضوع» من مدونة المحاسبة ببساطة. |

The number and wording are in `src/site.config.mjs`, once. `npm run verify` rejects any other number.

## Before publishing

- Recalculate every number independently. Substitute solutions back into the original equation.
- Link to a related article in the text, and add the new slug to `related` in an older article. `npm run verify` fails if nothing links to it.
- Name the standard or law a treatment depends on, and say when another framework differs.
- Say "الكتاب المدرسي" or name a grade only after checking it against the current official book.
- Record the calculations in `scripts/calculations.txt` under the article's slug; `npm run check:maths` recomputes them.
- Never name an author, teacher or institution, and never add a credential, result or testimonial. The publication is anonymous.
- Say something the existing articles do not. If it has no worked example, table or original explanation, it is not ready.

## Build and test

```
npm run dev          # http://localhost:4321
npm run check        # templates and types
npm run check:maths  # figures
npm run build        # production files
npm run verify       # links, metadata, schema, anonymity, WhatsApp number
npm run preview -- --port 4322
```
