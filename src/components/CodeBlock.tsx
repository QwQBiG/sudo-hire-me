import { useEffect, useState, type ReactNode } from 'react';
import { Check, Copy, WrapText } from 'lucide-react';

const languages = new Map([
  ['c', 'C'],
  ['cpp', 'C++'],
  ['python', 'Python 3'],
  ['rust', 'Rust'],
  ['zig', 'Zig'],
  ['java', 'Java'],
  ['kotlin', 'Kotlin'],
  ['javascript', 'JavaScript'],
  ['sql', 'SQL'],
  ['text', '文本'],
]);

export function CodeBlock({ children, language }: { children: ReactNode; language: string }) {
  const [wrap, setWrap] = useState(() => matchMedia('(max-width: 720px)').matches);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 2000);
    return () => window.clearTimeout(timer);
  }, [copied]);
  return (
    <figure className={`code-block ${wrap ? 'wrapped' : ''}`}>
      <figcaption>
        <span>{languages.get(language) ?? (language || 'CODE')}</span>
        <div>
          {copied && <span role="status">已复制</span>}
          <button
            aria-label="代码自动换行"
            title="代码自动换行"
            aria-pressed={wrap}
            onClick={() => setWrap((old) => !old)}
          >
            <WrapText size={16} />
          </button>
          <button
            aria-label="复制代码"
            title="复制代码"
            onClick={async (event) => {
              const code =
                event.currentTarget.closest('figure')?.querySelector('code')?.textContent ?? '';
              try {
                await navigator.clipboard.writeText(code);
                setCopied(true);
                setError('');
              } catch {
                setCopied(false);
                setError('未能复制，请选择代码文本。');
              }
            }}
          >
            {copied ? <Check size={16} /> : <Copy size={16} />}
          </button>
        </div>
      </figcaption>
      <pre>{children}</pre>
      {error && <p role="status">{error}</p>}
    </figure>
  );
}
