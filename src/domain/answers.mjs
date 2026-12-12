// Keep Markdown children (including code, lists and links) and original source positions.
const text = (node) => node.value ?? (node.children ?? []).map(text).join('');
const startsQuestion = (node) => node.type === 'strong' && /[？?]$/u.test(text(node));
const wrap = (hName, children, name) => ({
  type: 'answerBlock',
  data: { hName, hProperties: { className: [name] } },
  children,
});
const card = (prompt, body) =>
  wrap(
    'details',
    [wrap('summary', prompt, 'answer-prompt'), wrap('div', body, 'answer-body')],
    'answer-card',
  );

function followUps(nodes) {
  const groups = [];
  for (const node of nodes) {
    const first = node.type === 'paragraph' && node.children[0];
    if (first && node.children.slice(1).some(startsQuestion)) return null;
    if (first && startsQuestion(first)) {
      if (first.children.some((child) => !['text', 'inlineCode'].includes(child.type))) return null;
      const rest = node.children.slice(1);
      if (/\n[^\n]*[？?]/u.test(rest.map(text).join(''))) return null;
      const body = rest.length ? [{ ...node, children: rest }] : [];
      groups.push({ prompt: first.children, body });
    } else {
      if (!groups.length || (first && /[？?]/u.test(text(node)))) return null;
      groups.at(-1).body.push(node);
    }
  }
  if (groups.length < 2 || groups.some(({ body }) => !body.some((n) => text(n).trim())))
    return null;
  return [
    wrap(
      'section',
      groups.map(({ prompt, body }) => card(prompt, body)),
      'follow-ups',
    ),
  ];
}

function quiz(nodes) {
  const isAnswer = (node) =>
    node.type === 'paragraph' &&
    node.children[0]?.type === 'strong' &&
    /^(正确)?答案：[A-D]。$/u.test(text(node.children[0]));
  const start = nodes.findIndex(isAnswer);
  if (start < 2 || nodes.slice(start + 1).some(isAnswer)) return null;
  const list = nodes[start - 1].type === 'list';
  if (!list && start < 5) return null;
  const options = list ? nodes[start - 1].children : nodes.slice(start - 4, start);
  if (
    options.length !== 4 ||
    options.some(
      (item, i) =>
        item.type !== (list ? 'listItem' : 'paragraph') || !text(item).startsWith('ABCD'[i] + '. '),
    )
  )
    return null;
  return [
    ...nodes.slice(0, start),
    card([{ type: 'text', value: '答案与解析' }], nodes.slice(start)),
  ];
}

export function remarkAnswers() {
  return (tree) => {
    const nodes = tree.children;
    for (let i = 0; i < nodes.length; i++) {
      const heading = nodes[i];
      if (heading.type !== 'heading' || heading.depth !== 2) continue;
      const name = text(heading);
      const isFollowUp = name === '面试追问' || name === '常见追问';
      if (!isFollowUp && name !== '选择题') continue;
      let end = i + 1;
      while (end < nodes.length && !(nodes[end].type === 'heading' && nodes[end].depth <= 2)) end++;
      const section = nodes.slice(i + 1, end);
      if (section.some((node) => node.type === 'heading' || node.type === 'html')) continue;
      const result = isFollowUp ? followUps(section) : quiz(section);
      if (result) nodes.splice(i + 1, section.length, ...result);
    }
  };
}
