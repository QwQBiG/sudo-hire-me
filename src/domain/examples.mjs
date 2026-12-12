// The catalog records original Markdown line numbers, including headings after the examples.
export function exampleSection(headings) {
  const start = headings.findIndex((h) => h.depth === 2 && h.title === '多语言示例');
  if (start === -1) return null;
  const variants = [];
  let i = start + 1;
  while (headings[i]?.depth === 3) variants.push(headings[i++]);
  if (variants.length < 2) return null;
  return { id: headings[start].id, variants, end: headings[i]?.id };
}

export function readingBody(body, section, active) {
  if (!body || !section || active === '全部') return body;
  const { variants, end } = section;
  if (!variants.some((v) => v.title === active)) return body;
  const lines = body.split('\n');
  const index = (id) => (id ? Number(id.slice('section-'.length)) - 1 : lines.length);
  // Keep the full text if the fetched file and cached catalog belong to different builds.
  if (variants.some((v) => lines[index(v.id)]?.trim() !== '### ' + v.title)) return body;
  if (end && !lines[index(end)]?.startsWith('## ')) return body;
  for (const [i, variant] of variants.entries()) {
    if (variant.title !== active) {
      lines.fill('', index(variant.id), index(variants[i + 1]?.id ?? end));
    }
  }
  return lines.join('\n');
}
