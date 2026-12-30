# SEO release checklist

Release of 31 December 2026. `npm run build && npm run verify` repeats most checks below.

| | |
|---|---|
| Preferred address | https://www.math-teacher-kw.com (the host without www, and http, redirect to it with 308) |
| Sitemap | https://www.math-teacher-kw.com/sitemap.xml |
| Robots | https://www.math-teacher-kw.com/robots.txt |
| RSS | https://www.math-teacher-kw.com/rss.xml |

## Technical checks

- 155 pages built; 133 can be indexed and all 133 are in the sitemap. 105 of them are articles.
- Every indexable page has its own title (28 to 68 characters), its own description (89 to 153 characters), one H1 and no skipped heading level.
- No broken internal link among more than 10,000. `lang="ar"` and `dir="rtl"` on every page.
- Open Graph and X card tags, with a 1200 × 630 picture, on every page.
- Unknown addresses return a real 404.

## Canonical strategy

- Each page points to itself on `https://www.math-teacher-kw.com`, with a trailing slash. The origin is set once in `src/site.config.mjs`.
- An address without the slash redirects to the one with it (`trailingSlash` in `vercel.json`).
- Query strings do not create pages: the canonical has none. `/search/` is `noindex`.
- Pages 2 and up of a list are their own canonical, so articles stay reachable by crawling.
- Old addresses `/index.html`, `/articles.html` and `/articles` redirect permanently. Vercel adds the trailing slash before it applies `redirects`, so a `source` there must end with one. Fragments such as `/articles.html#article-3` cannot be redirected one by one; they arrive at `/blog/`.

## Indexability

- `noindex, follow`: `/search/`, the 404 page and tag pages (lists that repeat the category pages).
- Everything else is open. `robots.txt` blocks nothing, including CSS, JavaScript and images.

## Structured data

One JSON-LD graph per page: `Organization` (the publication itself, as publisher and author), `WebSite`, `Blog`, `WebPage` or a subtype, `BreadcrumbList`, and `BlogPosting` with `ImageObject` on articles. No person, rating, review, address or qualification is claimed. Dates match the dates on the page.

## Search Console: steps for the account owner

These need a Google sign-in. Status on release day: **not checked, no access.**

1. Open https://search.google.com/search-console and add a **Domain** property for `math-teacher-kw.com`. If it exists already, use it.
2. Verify with the DNS record Google shows. Alternative without DNS: a URL-prefix property with the HTML tag; put its code in the Vercel variable `PUBLIC_GOOGLE_SITE_VERIFICATION` and redeploy.
3. Sitemaps: submit `https://www.math-teacher-kw.com/sitemap.xml`. Remove any older entry.
4. URL inspection: test the home page, `/accounting/` and three articles, then ask for indexing.
5. After one to two weeks read Pages (what is not indexed, and why), Core Web Vitals and Enhancements (breadcrumbs).
6. Watch the old addresses leave the index. Do not use the removal tool on addresses that redirect.

## Limits

- Indexing and ranking are Google's decision. Neither has been claimed or measured.
- The domain changes subject, from a teaching institute to an accounting blog, and its words speak of mathematics. Google may need weeks to months to read it as an accounting publication.
- No named author or qualified reviewer. For legal and professional topics that limits the trust signals the site can show.
- Links from other sites were not examined.

## Articles that need a specialist: 17

**None of these reviews has happened.**

| # | Article | Address | Who |
|---|---|---|---|
| 1 | بعد تخصص المحاسبة في الكويت: المسارات والشهادات وما تطلبه كل منها | `accounting-careers-kuwait` | recheck rules yearly |
| 2 | السياسة والتقدير والخطأ: ثلاثة تغييرات لا تُعالج بالطريقة نفسها | `accounting-policies-estimates-errors` | accountant |
| 3 | مبادئ المحاسبة الأساسية: السبب وراء كل قيد | `accounting-principles` | accountant |
| 4 | قائمة المركز المالي: صورة المنشأة في لحظة واحدة | `balance-sheet` | accountant |
| 5 | قائمة التدفقات النقدية: أين ذهب الربح؟ | `cash-flow-statement` | accountant |
| 6 | الإهلاك: ثلاث طرق لحسابه مع القيود المحاسبية | `depreciation-methods` | accountant |
| 7 | بيع الأصول الثابتة والتخلص منها: ربح أم خسارة؟ | `disposal-of-fixed-assets` | accountant |
| 8 | مكافأة نهاية الخدمة في الكويت: كيف تُحسب؟ | `end-of-service-kuwait` | lawyer |
| 9 | كيف ترتبط القوائم المالية الأربع؟ خيط واحد من الربح إلى النقد | `how-financial-statements-connect` | accountant |
| 10 | المعايير الدولية IFRS وIAS: ما هي، ومن يلتزم بها في الكويت؟ | `ifrs-ias-overview` | accountant |
| 11 | قائمة الدخل: كيف تُعد، وماذا تقول كل طبقة من الربح؟ | `income-statement` | accountant |
| 12 | تقييم المخزون: الوارد أولًا أم المتوسط المرجح؟ | `inventory-valuation` | accountant |
| 13 | عقود الإيجار في IFRS 16: لماذا يظهر المحل المستأجر أصلًا؟ | `leases-ifrs-16` | accountant |
| 14 | توزيع أرباح شركة الأشخاص: راتب وفائدة ثم الباقي | `partnership-profit-sharing` | accountant |
| 15 | العملاء والدائنون والديون المشكوك فيها | `receivables-and-doubtful-debts` | accountant |
| 16 | متى يتحقق الإيراد؟ الخطوات الخمس في IFRS 15 على فاتورة واحدة | `revenue-recognition-ifrs-15` | accountant |
| 17 | قائمة التغيرات في حقوق الملكية: الجسر الذي ينساه الطلاب | `statement-of-changes-in-equity` | accountant |

Also check `gpa-calculation` against Kuwait University's current rules.
