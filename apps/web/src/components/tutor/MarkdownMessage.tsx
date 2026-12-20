import { useState } from 'react';
import { Check, Copy } from 'lucide-react';

function CodeBlock({ lang, code }: { lang: string; code: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard?.writeText(code);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="my-2 overflow-hidden rounded-lg border border-border-strong bg-bg-primary">
      <div className="flex items-center justify-between border-b border-border-subtle bg-bg-tertiary/70 px-2.5 py-1">
        <span className="font-mono text-[10px] uppercase text-text-muted">{lang || 'code'}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1 text-[10px] text-text-secondary hover:text-text-primary"
        >
          {copied ? <Check className="h-3 w-3 text-accent-emerald" /> : <Copy className="h-3 w-3" />}
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <pre className="overflow-x-auto p-2.5 font-mono text-[11px] leading-relaxed text-text-primary">
        <code>{code}</code>
      </pre>
    </div>
  );
}

function formatMathExpr(raw: string): string {
  return raw
    .replace(/\\lceil/g, '⌈')
    .replace(/\\rceil/g, '⌉')
    .replace(/\\lfloor/g, '⌊')
    .replace(/\\rfloor/g, '⌋')
    .replace(/\\div\b/g, '÷')
    .replace(/\\approx\b/g, '≈')
    .replace(/\\pm\b/g, '±')
    .replace(/\\ldots|\\dots/g, '…')
    .replace(/\\le\b/g, '≤')
    .replace(/\\ge\b/g, '≥')
    .replace(/\\neq\b/g, '≠')
    .replace(/\\times\b/g, '×')
    .replace(/\\cdot\b/g, '·')
    .replace(/\\sum\b/g, '∑')
    .replace(/\\infty\b/g, '∞')
    .replace(/\\rightarrow|\\to\b/g, '→')
    .replace(/\\sqrt\{([^}]+)\}/g, '√($1)')
    .replace(/\\frac\{([^}]+)\}\{([^}]+)\}/g, '($1 / $2)')
    .replace(/\\(?:text|mathbf|mathrm|mathit)\{([^}]+)\}/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

function renderInline(text: string) {
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*|\$[^$\n]+\$)/g);
  return parts.map((part, i) => {
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code
          key={i}
          className="rounded bg-bg-tertiary px-1 py-0.5 font-mono text-[11px] text-accent-cyan"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={i} className="font-semibold text-text-primary">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('$') && part.endsWith('$') && part.length > 2) {
      return (
        <span
          key={i}
          className="rounded bg-bg-tertiary/70 px-1 py-0.5 font-mono text-[11px] text-accent-violet"
        >
          {formatMathExpr(part.slice(1, -1))}
        </span>
      );
    }
    return <span key={i}>{part}</span>;
  });
}

export function MarkdownMessage({ content }: { content: string }) {
  const segments = content.split(/```(\w*)\n([\s\S]*?)```/g);

  return (
    <div className="space-y-1.5 text-xs leading-relaxed text-text-secondary">
      {segments.map((seg, idx) => {
        if (idx % 3 === 1) return null;
        if (idx % 3 === 2) {
          const lang = segments[idx - 1] ?? '';
          return <CodeBlock key={idx} lang={lang} code={seg.trimEnd()} />;
        }

        return seg
          .split('\n')
          .map((line, lineIdx) => {
            const trimmed = line.trim();
            if (!trimmed) return <div key={`${idx}-${lineIdx}`} className="h-1" />;
            if (trimmed.startsWith('$$') && trimmed.endsWith('$$') && trimmed.length > 4) {
              return (
                <div
                  key={`${idx}-${lineIdx}`}
                  className="my-1.5 overflow-x-auto rounded-md border border-border-subtle bg-bg-tertiary/50 px-2.5 py-1.5 text-center font-mono text-[11px] text-accent-violet"
                >
                  {formatMathExpr(trimmed.slice(2, -2))}
                </div>
              );
            }
            if (/^#{1,6}\s+/.test(trimmed)) {
              return (
                <p key={`${idx}-${lineIdx}`} className="pt-1 font-semibold text-text-primary">
                  {renderInline(trimmed.replace(/^#{1,6}\s+/, ''))}
                </p>
              );
            }
            if (/^\d+\.\s+/.test(trimmed)) {
              const numMatch = trimmed.match(/^(\d+\.)\s+(.*)$/);
              if (numMatch) {
                return (
                  <div key={`${idx}-${lineIdx}`} className="flex gap-1.5 pl-1">
                    <span className="font-mono text-[11px] text-accent-cyan">{numMatch[1]}</span>
                    <span>{renderInline(numMatch[2] ?? '')}</span>
                  </div>
                );
              }
            }
            if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
              return (
                <div key={`${idx}-${lineIdx}`} className="flex gap-1.5 pl-1">
                  <span className="text-accent-cyan">•</span>
                  <span>{renderInline(trimmed.slice(2))}</span>
                </div>
              );
            }
            return <p key={`${idx}-${lineIdx}`}>{renderInline(trimmed)}</p>;
          });
      })}
    </div>
  );
}
