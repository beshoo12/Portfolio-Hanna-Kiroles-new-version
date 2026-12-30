// Sums typed in Arabic sentences («11,100 − 3,350 = 7,750») are isolated left-to-right,
// so they read in the same direction as the typeset formulas.
const NUM = String.raw`[(−]?\d[\d,.]*\d?%?\)?`;
const SUM = new RegExp(String.raw`${NUM}(?:\s[−+×÷=]\s${NUM})+`, 'g');

export function rehypeArithmetic() {
  const walk = (node) => {
    if (!node.children || ['svg', 'code'].includes(node.tagName ?? node.name) || node.properties?.className?.includes?.('katex')) return;
    node.children = node.children.flatMap((child) => {
      if (child.type !== 'text') { walk(child); return child; }
      const out = [];
      let last = 0;
      for (const m of child.value.matchAll(SUM)) {
        const sum = m[0].replace(/[.,]$/, '');
        if (m.index > last) out.push({ type: 'text', value: child.value.slice(last, m.index) });
        out.push({ type: 'element', tagName: 'span', properties: { className: ['ltr'] }, children: [{ type: 'text', value: sum }] });
        last = m.index + sum.length;
      }
      if (!out.length) return child;
      if (last < child.value.length) out.push({ type: 'text', value: child.value.slice(last) });
      return out;
    });
  };
  return walk;
}
