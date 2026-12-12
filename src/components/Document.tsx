import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { flushSync } from 'react-dom';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Bookmark,
  ChevronDown,
  Clock3,
  Download,
  RotateCcw,
} from 'lucide-react';
import ReactMarkdown, { type Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { CodeBlock } from './CodeBlock';
import { exampleSection, readingBody } from '../domain/examples.mjs';
import { remarkAnswers } from '../domain/answers.mjs';
import type { DocumentSummary, LessonProgress } from '../types';

const preference = 'sudo-hire-me-docs:example-language';
const ExampleControls = createContext<{ id?: string; buttons: ReactNode }>({ buttons: null });

// A stable heading component keeps keyboard focus on the selected language across renders.
const ReadingHeading: Components['h2'] = ({ node, ...props }) => {
  const controls = useContext(ExampleControls);
  const id = `section-${node?.position?.start.line}`;
  return (
    <>
      <h2 tabIndex={-1} id={id} {...props} />
      {id === controls.id && controls.buttons}
    </>
  );
};

const ReadingCode: Components['pre'] = ({ children, node }) => {
  const code = node?.children[0];
  const classes = code?.type === 'element' ? code.properties.className : undefined;
  const language = Array.isArray(classes)
    ? classes.find((name) => String(name).startsWith('language-'))
    : undefined;
  return (
    <CodeBlock key={node?.position?.start.line} language={String(language ?? '').slice(9)}>
      {children}
    </CodeBlock>
  );
};

const AnswerSection: Components['section'] = ({ children, node, ...props }) => {
  const root = useRef<HTMLElement>(null);
  const [expanded, setExpanded] = useState(0);
  const count =
    node?.children.filter((child) => child.type === 'element' && child.tagName === 'details')
      .length ?? 0;
  useEffect(() => {
    const group = root.current;
    if (!group) return;
    // Native toggle events also cover keyboard activation and find-in-page.
    const sync = () => setExpanded(group.querySelectorAll(':scope > details[open]').length);
    group.addEventListener('toggle', sync, true);
    sync();
    return () => group.removeEventListener('toggle', sync, true);
  }, [count]);
  if (props.className !== 'follow-ups') return <section {...props}>{children}</section>;
  const allOpen = expanded === count;
  return (
    <section {...props} ref={root} aria-label="追问练习">
      <div className="answer-toolbar">
        <span>
          已展开 {expanded} / {count}
        </span>
        <button
          type="button"
          onClick={() => {
            root.current
              ?.querySelectorAll<HTMLDetailsElement>(':scope > details')
              .forEach((item) => {
                item.open = !allOpen;
              });
            setExpanded(allOpen ? 0 : count);
          }}
        >
          {allOpen ? '收起全部回答' : '展开全部回答'}
        </button>
      </div>
      {children}
    </section>
  );
};

const AnswerPrompt: Components['summary'] = ({ children, node: _node, ...props }) => (
  <summary {...props}>
    <span>{children}</span>
    <ChevronDown size={17} aria-hidden="true" />
  </summary>
);

export function Document({
  document,
  documents,
  record,
  reducedMotion,
  update,
}: {
  document: DocumentSummary;
  documents: DocumentSummary[];
  record: LessonProgress;
  reducedMotion: boolean;
  update: (patch: Partial<LessonProgress>) => void;
}) {
  const [body, setBody] = useState('');
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [preferred, setPreferred] = useState(() => {
    try {
      return localStorage.getItem(preference) ?? 'C';
    } catch {
      return 'C';
    }
  });
  const examples = exampleSection(document.headings);
  const choices = examples ? [...examples.variants.map((v) => v.title), '全部'] : [];
  const active = choices.includes(preferred) ? preferred : choices[0];
  function selectLanguage(title: string) {
    setPreferred(title);
    try {
      localStorage.setItem(preference, title);
    } catch {
      // Language selection is still available without persistent storage.
    }
  }
  const buttons = examples && (
    <div className="example-picker" role="group" aria-label="选择代码语言">
      {choices.map((choice) => (
        <button
          key={choice}
          aria-pressed={active === choice}
          onClick={() => selectLanguage(choice)}
        >
          {choice === '全部' ? '全部展开' : choice}
        </button>
      ))}
    </div>
  );
  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    setBody('');
    setError(false);
    const timeout = setTimeout(() => controller.abort(), 15000);
    fetch(`${import.meta.env.BASE_URL}reading/${document.slug}.md`, { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error('Document request failed');
        const value = await response.text();
        if (active) setBody(value);
      })
      .catch(() => {
        if (active) setError(true);
      })
      .finally(() => clearTimeout(timeout));
    return () => {
      active = false;
      clearTimeout(timeout);
      controller.abort();
    };
  }, [document.slug, attempt]);
  const index = documents.findIndex((entry) => entry.slug === document.slug);
  const previous = documents[index - 1],
    next = documents[index + 1];
  const sectionId = (title: string) =>
    document.headings.find((item) => item.depth === 2 && item.title === title)?.id;
  const shortcuts = [
    [sectionId('开放题'), '口述题'],
    [sectionId('面试回答'), '面试短答'],
    [examples?.id, '代码示例'],
    [document.followUpId, '追问'],
    [sectionId('选择题'), '自测'],
  ].flatMap(([id, label]) => (id ? [{ id, label }] : []));
  function jumpTo(id: string) {
    const selected = examples?.variants.find((entry) => entry.id === id);
    if (selected && active !== '全部' && active !== selected.title) {
      flushSync(() => selectLanguage(selected.title));
    }
    const heading = window.document.getElementById(id);
    if (!heading) return;
    heading.focus({ preventScroll: true });
    heading.scrollIntoView({
      behavior:
        reducedMotion || matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
      block: 'start',
    });
  }
  return (
    <div className="document-layout">
      <article className="document">
        <a className="back-link" href="#/home">
          <ArrowLeft size={15} />
          全部文档
        </a>
        <header className="document-heading">
          <span className="eyebrow">{document.subject}</span>
          <h1>{document.articleTitle || document.title}</h1>
          <p>{document.description}</p>
          <div className="document-actions">
            <span>
              <Clock3 size={15} />
              {document.minutes} 分钟
            </span>
            <label>
              <input
                type="checkbox"
                checked={record.read}
                onChange={(event) => update({ read: event.currentTarget.checked })}
              />
              已读
            </label>
            <button
              className="icon-button"
              aria-pressed={record.bookmark}
              aria-label="收藏本课"
              title="收藏本课"
              onClick={() => update({ bookmark: !record.bookmark })}
            >
              <Bookmark size={17} fill={record.bookmark ? 'currentColor' : 'none'} />
            </button>
            <a
              className="icon-button"
              title="下载 Markdown"
              aria-label="下载 Markdown"
              download
              href={`${import.meta.env.BASE_URL}lessons/${document.slug}.md`}
            >
              <Download size={17} />
            </a>
          </div>
          {body && shortcuts.length > 0 && (
            <nav className="reading-links" aria-label="快速定位">
              {shortcuts.map(({ id, label }) => (
                <button key={id} onClick={() => jumpTo(id)}>
                  {label}
                  <ArrowDown size={14} />
                </button>
              ))}
            </nav>
          )}
        </header>
        {error ? (
          <div className="empty" role="status">
            <p>文档暂时没能加载</p>
            <button className="secondary" onClick={() => setAttempt((value) => value + 1)}>
              <RotateCcw size={16} />
              重试
            </button>
          </div>
        ) : !body ? (
          <p role="status" className="empty">
            正在加载文档…
          </p>
        ) : (
          <div className="markdown">
            <ExampleControls.Provider value={{ id: examples?.id, buttons }}>
              <ReactMarkdown
                remarkPlugins={[remarkGfm, remarkAnswers]}
                skipHtml
                components={{
                  h1: ({ children, node }) =>
                    document.articleTitle &&
                    node?.position?.start.line === document.titleLine ? null : (
                      <h2>{children}</h2>
                    ),
                  pre: ReadingCode,
                  section: AnswerSection,
                  summary: AnswerPrompt,
                  table: ({ node: _node, ...props }) => (
                    <div className="table-scroll">
                      <table {...props} />
                    </div>
                  ),
                  h2: ReadingHeading,
                  h3: ({ node, ...props }) => (
                    <h3 tabIndex={-1} id={`section-${node?.position?.start.line}`} {...props} />
                  ),
                }}
              >
                {readingBody(body, examples, active)}
              </ReactMarkdown>
            </ExampleControls.Provider>
          </div>
        )}
        <nav className="document-next" aria-label="相邻课程">
          {previous ? (
            <a href={`#/lesson/${previous.slug}`}>
              <ArrowLeft size={17} />
              <span>
                <small>上一篇</small>
                {previous.title}
              </span>
            </a>
          ) : (
            <span />
          )}
          {next && (
            <a href={`#/lesson/${next.slug}`}>
              <span>
                <small>下一篇</small>
                {next.title}
              </span>
              <ArrowRight size={17} />
            </a>
          )}
        </nav>
      </article>
      <aside className="document-rail">
        <details className="document-toc" open>
          <summary>本篇目录</summary>
          {document.headings.map((heading) => (
            <button
              key={heading.id}
              className={heading.depth === 3 ? 'nested' : ''}
              onClick={() => jumpTo(heading.id)}
            >
              {heading.title}
            </button>
          ))}
        </details>
        <label className="document-notes">
          我的理解
          <textarea
            value={record.note}
            maxLength={5000}
            placeholder="用自己的话记下概念、例子和边界…"
            onChange={(event) => update({ note: event.target.value })}
          />
          <small>{record.note.length} / 5000</small>
        </label>
        {document.prerequisites.length > 0 && (
          <section className="prerequisites">
            <h2>先理解这些</h2>
            {document.prerequisites.map((slug) => (
              <a key={slug} href={`#/lesson/${slug}`}>
                {documents.find((entry) => entry.slug === slug)?.title}
                <ArrowRight size={14} />
              </a>
            ))}
          </section>
        )}
      </aside>
    </div>
  );
}
