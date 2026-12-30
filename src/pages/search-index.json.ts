import { articleUrl, categoryOf, getArticles, plainText } from '../lib/articles';
import { normalize, tokens } from '../lib/normalize';

/** Titles and excerpts are kept readable; bodies are reduced to unique normalised words to stay small. */
export async function GET() {
  const docs = (await getArticles()).map((a) => {
    const body = a.body ?? '';
    const headings = [...body.matchAll(/^#{2,3}\s+(.+)$/gm)].map((m) => m[1]).join(' ');
    const keywords = [a.data.primaryKeyword, ...a.data.secondaryKeywords].join(' ');
    return {
      u: articleUrl(a),
      t: a.data.title,
      e: a.data.excerpt,
      c: categoryOf(a).label,
      g: a.data.tags,
      h: normalize(plainText(`${headings} ${keywords}`)),
      b: [...new Set(tokens(plainText(body)))].join(' '),
    };
  });
  return new Response(JSON.stringify(docs), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
}
