import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { buildDocs, parseDocument } from '../scripts/build-docs.mjs';
import { assertPublicFiles } from '../scripts/check-boundary.mjs';
import { exampleSection, readingBody } from '../src/domain/examples.mjs';
import { remarkAnswers } from '../src/domain/answers.mjs';

test('all exported documents retain identities and valid headings', async () => {
  const documents = await buildDocs();
  assert.equal(documents.length, 233);
  assert.equal(new Set(documents.map((document) => document.slug)).size, 233);
  assert.ok(documents.every((document) => document.headings.length > 0));
  for (const document of documents) {
    assert.ok(document.articleTitle, document.slug);
    assert.ok(document.titleLine >= 1);
    for (const title of ['开放题', '面试回答', '选择题']) {
      assert.ok(
        document.headings.some((h) => h.depth === 2 && h.title === title),
        document.slug,
      );
    }
  }
  const first = documents.find((document) => document.slug === 'binary-representation');
  assert.equal(first.subject, '计算机基础');
  assert.ok(!('lab' in first) && !('quiz' in first));
  for (const document of documents) {
    const { slug, headings, followUpId } = document;
    const sections = headings.filter((h) => h.depth === 2);
    const target = sections.find((item) => item.id === followUpId);
    assert.ok(target, slug);
    assert.match(target.title, /追问/u, document.slug);
    const lines = (
      await readFile(new URL(`../public/reading/${slug}.md`, import.meta.url), 'utf8')
    ).split('\n');
    function section(heading) {
      const next = sections[sections.indexOf(heading) + 1];
      const start = (h) => Number(h.id.slice('section-'.length)) - 1;
      return lines.slice(start(heading), next ? start(next) : lines.length).join('\n');
    }
    const prompts = section(target);
    const questions = prompts.match(/^\*\*.+[？?]\*\*/gmu)?.length ?? 0;
    assert.ok(questions >= 2, slug);
    const rendered = renderReading(prompts);
    assert.equal(rendered.match(/<details class="answer-card">/g)?.length, questions, slug);
    const quiz = renderReading(section(sections.find((s) => s.title === '选择题')));
    assert.equal(
      quiz.match(/<summary class="answer-prompt">答案与解析<\/summary>/g)?.length,
      1,
      slug,
    );
  }
});
test('follow-up shortcuts prefer the full section and skip unrelated or nested headings', async () => {
  const filename = 'c-malloc-free.md';
  const raw = await readFile(new URL(`../content/lessons/${filename}`, import.meta.url), 'utf8');
  const source = raw.slice(0, raw.indexOf('\n# '));
  function target(body) {
    const { metadata } = parseDocument(`${source}\n# 例题\n\n${body}\n`, filename);
    return metadata.headings.find((item) => item.id === metadata.followUpId)?.title;
  }
  for (const title of ['常见追问', '追问：为什么', '面试追问：怎样判断', '追问: 怎么做']) {
    assert.equal(target(`## ${title}`), title);
    assert.equal(target(`## ${title}\n\n## 面试追问`), '面试追问');
  }
  assert.equal(target('## 追问准备\n\n### 面试追问\n\n## 追问：'), undefined);
});
test('Markdown AST does not treat a heading inside code as a document heading', async () => {
  const raw = await readFile(
    new URL('../content/lessons/binary-representation.md', import.meta.url),
    'utf8',
  );
  const parsed = parseDocument(
    `${raw}\n\n\`\`\`text\n## fake heading\n\`\`\`\n`,
    'binary-representation.md',
  );
  assert.ok(!parsed.metadata.headings.some((heading) => heading.title === 'fake heading'));
  const title = parsed.content.split('\n')[parsed.metadata.titleLine - 1];
  assert.equal(title.trim(), '# ' + parsed.metadata.articleTitle);
  assert.throws(() => parseDocument(raw, 'other.md'), /differ/);
});
test('language selection preserves the intro, heading locations and the unfiltered download', async () => {
  const filename = 'binary-search.md';
  const raw = await readFile(new URL(`../content/lessons/${filename}`, import.meta.url), 'utf8');
  const { content, metadata } = parseDocument(raw, filename);
  const section = exampleSection(metadata.headings);
  assert.deepEqual(
    section.variants.map((h) => h.title),
    ['C', 'C++', 'Python 3', 'Rust', 'Zig', 'Java', 'Kotlin'],
  );
  for (const { title, id } of section.variants) {
    const visible = readingBody(content, section, title);
    const { metadata: filtered } = parseDocument(
      raw.replace(content, () => visible),
      filename,
    );
    assert.equal(filtered.followUpId, metadata.followUpId);
    assert.deepEqual(exampleSectionHeadings(filtered), [id]);
    assert.ok(visible.includes(content.slice(0, content.indexOf('### C\n'))));
  }
  function exampleSectionHeadings(doc) {
    return doc.headings.filter((h) => section.variants.some((v) => h.id === v.id)).map((h) => h.id);
  }
  for (const value of ['全部', 'unavailable'])
    assert.equal(readingBody(content, section, value), content);
  const stale = '\n' + content;
  assert.equal(readingBody(stale, section, 'C'), stale);
  assert.equal(exampleSection([{ title: '多语言示例', depth: 3 }]), null);
});
function renderReading(body, withAnswers = true) {
  return renderToStaticMarkup(
    createElement(ReactMarkdown, {
      children: body,
      remarkPlugins: withAnswers ? [remarkGfm, remarkAnswers] : [remarkGfm],
      skipHtml: true,
      components: {
        h2: ({ children, node }) =>
          createElement('h2', { id: 'section-' + node.position.start.line }, children),
      },
    }),
  );
}

test('follow-ups preserve Markdown blocks and heading lines without interpreting HTML', () => {
  const body = [
    '## 面试追问',
    '**为什么用 `mid`？** 避免遗漏。',
    '补充一段。',
    '**空输入呢？**',
    '- 直接返回',
    '```text\n## 不是真正的标题\n**不是问题？**\n```',
    '参见 [文档](https://example.org) 和 <em>原文</em>。',
    '## 参考资料',
  ].join('\n\n');
  for (const title of ['面试追问', '常见追问']) {
    const html = renderReading(body.replace('面试追问', title));
    assert.equal(html.match(/<details class="answer-card">/g)?.length, 2);
    assert.match(html, /<summary[^>]*>为什么用 <code>mid<\/code>？<\/summary>/);
    assert.match(html, /补充一段。<\/p><\/div><\/details>/);
    assert.match(html, /<li>直接返回<\/li>/);
    assert.match(html, /<code class="language-text">## 不是真正的标题/);
    assert.match(html, /<a href="https:\/\/example.org">文档<\/a>/);
    assert.doesNotMatch(html, /<em>|<details[^>]* open/);
    const line = body.split('\n').indexOf('## 参考资料') + 1;
    assert.ok(html.endsWith(`</section>\n<h2 id="section-${line}">参考资料</h2>`));
  }
});

test('ambiguous questions, old formats and unrelated sections keep their original layout', () => {
  for (const body of [
    '## 原理\n\n**第一问？** 甲\n\n**第二问？** 乙',
    '## 面试追问\n\n“怎么做？”继续读。',
    '## 面试追问\n\n**第一问？**\n\n**第二问？** 乙',
    '## 面试追问\n\n**第一问？** 甲\n**第二问？** 乙\n\n**第三问？** 丙',
    '## 面试追问\n\n**第一问？** 甲\n\n### 小节\n\n**第二问？** 乙',
    '## 选择题\n\n问题\n\n- A. 甲\n- B. 乙\n\n**答案：A。** 说明。',
  ]) {
    assert.equal(renderReading(body), renderReading(body, false));
  }
});

test('only the answer after four quiz options folds, including its explanation list', () => {
  const options = ['A. 甲', 'B. 乙', 'C. 丙', 'D. 丁'];
  for (const block of [options.join('\n\n'), options.map((s) => '- ' + s).join('\n')]) {
    const body = '## 选择题\n\n选哪个？\n\n' + block + '\n\n**正确答案：B。**\n\n- 原因。';
    const html = renderReading(body);
    assert.ok(html.indexOf('D. 丁') < html.indexOf('<details'));
    assert.match(html, /<summary[^>]*>答案与解析<\/summary>/);
    assert.match(html, /<strong>正确答案：B。<\/strong>/);
    assert.match(html, /<li>原因。<\/li>\n<\/ul><\/div><\/details>/);
  }
});

test('public whitelist accepts only documents and the reader', () => {
  assert.doesNotThrow(() =>
    assertPublicFiles(['src/components/Document.tsx', 'content/lessons/binary-representation.md']),
  );
  for (const file of [
    'src/labs/Bits.tsx',
    'src/runners/sql.worker.ts',
    'server/payments.ts',
    '.env',
    'public/data/paid.json',
    '../secret.md',
  ]) {
    assert.throws(() => assertPublicFiles([file]), /whitelist/);
  }
});
test('artifact whitelist rejects stale runtimes and payment files', () => {
  assert.doesNotThrow(() =>
    assertPublicFiles(
      [
        'index.html',
        'assets/index-safe.js',
        'assets/Document-safe.js',
        'assets/catalog-safe.js',
        'reading/binary-representation.md',
      ],
      true,
    ),
  );
  for (const file of ['assets/sql.wasm', 'assets/CodeLab.js', 'data/paid.json', 'private.zip']) {
    assert.throws(() => assertPublicFiles([file], true), /whitelist/);
  }
});
