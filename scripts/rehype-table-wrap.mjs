// Wraps Markdown tables so wide ones scroll inside themselves on phones.
export function rehypeTableWrap() {
  const walk = (node) => {
    if (!node.children) return;
    node.children = node.children.map((child) => {
      if (child.type === 'element' && child.tagName === 'table') {
        return {
          type: 'element',
          tagName: 'div',
          properties: { className: ['table-wrap'], tabIndex: 0, role: 'region', ariaLabel: 'جدول' },
          children: [child],
        };
      }
      walk(child);
      return child;
    });
  };
  return walk;
}
