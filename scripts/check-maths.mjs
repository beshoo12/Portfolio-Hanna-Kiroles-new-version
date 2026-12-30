// Recomputes the figures printed in the articles: npm run check:maths
// 1. scripts/calculations.txt  lines of `slug: expression = value`, written with each article.
// 2. every plain arithmetic equality found in the article text or its LaTeX.
import { readdir, readFile } from 'node:fs/promises';

const DIR = 'src/content/articles';
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
const factorial = (n) => (n < 2 ? 1 : n * factorial(n - 1));
const prime = (n) => { for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return n > 1; };
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const env = {
  ...Object.fromEntries(['sqrt', 'cbrt', 'floor', 'sin', 'cos', 'tan', 'asin', 'log', 'log10', 'abs'].map((k) => [k, Math[k]])),
  pi: Math.PI, gcd, factorial, prime, range,
  round: (x, d = 0) => Math.round(x * 10 ** d + Math.sign(x) * 1e-7) / 10 ** d,
  lcm: (a, b) => (a * b) / gcd(a, b),
  comb: (n, r) => factorial(n) / factorial(r) / factorial(n - r),
  sum: (a, b) => range(a, b).reduce((t, x) => t + x, 0),
  pairs: (faces, total) => range(1, faces).flatMap((a) => range(1, faces).map((b) => a + b)).filter((x) => x === total).length,
  allprime: (a, b, f) => range(a, b).every((n) => prime(f(n))) ? 1 : 0,
};
const run = (e) => Function(...Object.keys(env), `"use strict";return (${e})`)(...Object.values(env));
const close = (a, b, tol) => Math.abs(a - b) <= tol + 1e-9 * Math.max(1, Math.abs(b));
const bad = [];
// Wrong on purpose: the article shows the mistake, then corrects it.
const SHOWN_AS_MISTAKES = ['calculation-errors: -4^2=16', 'calculation-errors: 0.3 × 0.2 = 0.6', 'fractions-explained: \\frac{1}{2} + \\frac{1}{2} = \\frac{2}{4}'];

const lines = (await readFile('scripts/calculations.txt', 'utf8')).split(/\r?\n/).filter((l) => /^[a-z0-9-]+: /.test(l));
const covered = new Map();
for (const l of lines) {
  const [, slug, expr, value] = l.match(/^([a-z0-9-]+): (.*) = (.*)$/) ?? [];
  covered.set(slug, (covered.get(slug) ?? 0) + 1);
  try { if (!close(run(expr), run(value), 0)) bad.push(`${slug}: ${expr} gives ${run(expr)}, article says ${value}`); }
  catch (e) { bad.push(`${l}: ${e.message}`); }
}

// LaTeX or prose to a JS expression. Returns null when anything but arithmetic is left.
const toJs = (s) => {
  let x = s.replaceAll('{,}', '').replace(/(^|[^\d.}])(\d+)(?=\\d?frac)/g, '$1$2+').replace(/(\d),(?=\d{3}(?!\d))/g, '$1').replace(/\\(?:d|t)?frac(\d)(\d)/g, '($1/$2)').replace(/\\sqrt(\d)/g, 'sqrt($1)').replace(/\\(left|right|displaystyle|;|,|!)/g, '');
  for (let i = 0; i < 4; i++) x = x.replace(/\\[dt]?frac\{([^{}]*)\}\{([^{}]*)\}/g, '(($1)/($2))').replace(/\\sqrt\{([^{}]*)\}/g, 'sqrt($1)').replace(/\^\{([^{}]*)\}/g, '**($1)');
  x = x.replace(/\^(\d)/g, '**$1').replace(/\\times|\\cdot|×/g, '*').replace(/\\div|÷/g, '/').replaceAll('−', '-').replace(/\\%|%/g, '/100').replace(/²/g, '**2').replace(/³/g, '**3').replace(/\*\*\s*\n/g, '');
  x = x.replace(/(\d|\))\s*(?=sqrt|\()/g, '$1*').replace(/sqrt\*\(/g, 'sqrt(').replace(/\*\*\*/g, '**').replace(/\)(?=\d)/g, ')*');
  // JavaScript refuses -3**2; mathematics reads it as -(3**2).
  x = x.replace(/(^|[(*/+-]\s*)-\s*([\d.]+)\*\*(\d+)/g, '$1-($2**$3)');
  return /^[\d\s.+\-*/()]*(?:sqrt|[\d\s.+\-*/()])*$/.test(x) && /\d/.test(x) ? x : null;
};
const decimals = (s) => (s.match(/\.(\d+)\s*\)*$/)?.[1].length ?? 0);
let scanned = 0;
const test = (slug, chain) => {
  const parts = chain.split(/(\\approx|≈|=)/);
  for (let i = 0; i + 2 < parts.length; i += 2) {
    const [a, op, b] = [parts[i], parts[i + 1], parts[i + 2]];
    if (!/[+\-−×÷^²³*/]|\\(times|div|cdot|[dt]?frac|sqrt)/.test(a.trim().slice(1) + b.trim().slice(1))) continue;
    if (SHOWN_AS_MISTAKES.includes(`${slug}: ${(a + op + b).trim()}`)) continue;
    // "40/250 × 100 = 16%" is the usual way to write a percentage.
    const [x, y] = [toJs(a), toJs(/(×|\\times) 100\s*$/.test(a) ? b.replace(/\\?%/, '') : b)];
    if (!x || !y) continue;
    let l, r; try { l = run(x); r = run(y); } catch { continue; }
    if (!Number.isFinite(l) || !Number.isFinite(r)) continue;
    scanned++;
    const tol = op === '=' ? 0 : Math.max(0.51 * 10 ** -decimals(b.trim()), Math.abs(r) * 0.005);
    if (!close(l, r, tol)) bad.push(`${slug}: «${(a + op + b).trim()}» is ${+l.toFixed(4)} against ${+r.toFixed(4)}`);
  }
};
const files = (await readdir(DIR)).filter((f) => f.endsWith('.mdx'));
for (const f of files) {
  const slug = f.slice(0, -4);
  let body = (await readFile(`${DIR}/${f}`, 'utf8')).replace(/^---[\s\S]*?\n---/, '').replace(/<svg[\s\S]*?<\/svg>/g, '').replace(/^- /gm, '');
  body = body.replace(/\$\$([\s\S]*?)\$\$|\$([^$\n]+)\$/g, (_, a, b) => { for (const c of (a ?? b).split(/\\Longrightarrow|\\qquad|\\quad|\\Rightarrow|\\\\|&|,\s|\\;\\text/)) test(slug, c); return ' ؛ '; });
  for (const m of body.replaceAll('**', '').matchAll(/(?<![\d.,])(?<![×÷+−=] )[(\d−-][\d\s.,+−×÷/()²³%-]*(?:(?:=|≈)\s*[\d\s.,+−×÷/()²³%-]+)+/g)) test(slug, m[0].replace(/[.,\s(]+$/, '').replace(/([^\d]),/g, '$1'));
}
const none = files.map((f) => f.slice(0, -4)).filter((s) => !covered.has(s));
console.log(`${lines.length} recorded calculations in ${covered.size} articles, ${scanned} equalities found in the text.`);
console.log(`No recorded calculations: ${none.join(', ') || 'none'}`);
if (bad.length) { console.error(bad.join('\n'), `\n${bad.length} mismatch(es)`); process.exit(1); }
console.log('Every figure checked agrees.');
