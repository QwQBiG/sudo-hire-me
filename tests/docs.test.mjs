import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { buildDocs, parseDocument } from '../scripts/build-docs.mjs';
import { assertPublicFiles } from '../scripts/check-boundary.mjs';
import { exampleSection, readingBody } from '../src/domain/examples.mjs';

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
  const followUps = documents.filter((document) => document.followUpId);
  assert.ok(followUps.length >= 97);
  for (const document of followUps) {
    const target = document.headings.find((item) => item.id === document.followUpId);
    assert.equal(target?.depth, 2, document.slug);
    assert.match(target.title, /追问/u, document.slug);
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
