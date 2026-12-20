import { useEffect, useRef, useState } from 'react';
import { Minus, Plus, WrapText } from 'lucide-react';
import { cn } from '@/lib/cn';

export function CodeSyncPanel({
  code,
  activeLine,
  languageLabel,
  syncUnavailable,
}: {
  code: string;
  activeLine: number | null;
  languageLabel?: string;
  syncUnavailable?: boolean;
}) {
  const [fontSize, setFontSize] = useState(12);
  const [wordWrap, setWordWrap] = useState(false);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const activeLineRef = useRef<HTMLDivElement | null>(null);
  const lines = code.split('\n');

  useEffect(() => {
    const container = scrollContainerRef.current;
    const lineEl = activeLineRef.current;
    if (!container || !lineEl) return;
    const cTop = container.scrollTop;
    const cBottom = cTop + container.clientHeight;
    const elTop = lineEl.offsetTop;
    const elBottom = elTop + lineEl.offsetHeight;
    if (elTop < cTop + 16) {
      container.scrollTo({ top: Math.max(0, elTop - 24), behavior: 'smooth' });
    } else if (elBottom > cBottom - 16) {
      container.scrollTo({ top: elBottom - container.clientHeight + 24, behavior: 'smooth' });
    }
  }, [activeLine]);

  return (
    <div className="flex flex-col overflow-hidden rounded-lg border border-border-subtle bg-bg-primary/80">
      <div className="flex items-center justify-between border-b border-border-subtle bg-bg-secondary/70 px-3 py-1.5 text-[11px]">
        <span className="font-mono font-semibold text-text-secondary">
          {languageLabel ?? 'Reference Code'}
        </span>
        {syncUnavailable && (
          <span className="rounded bg-bg-tertiary px-1.5 py-0.5 text-[10px] text-text-muted">
            Line sync unavailable for this language
          </span>
        )}
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setFontSize((s) => Math.max(11, s - 1))}
            aria-label="Decrease code font size"
            className="rounded p-1 text-text-muted hover:bg-bg-tertiary hover:text-text-primary"
          >
            <Minus className="h-3 w-3" />
          </button>
          <span className="w-7 text-center font-mono text-[10px] text-text-muted">{fontSize}px</span>
          <button
            type="button"
            onClick={() => setFontSize((s) => Math.min(18, s + 1))}
            aria-label="Increase code font size"
            className="rounded p-1 text-text-muted hover:bg-bg-tertiary hover:text-text-primary"
          >
            <Plus className="h-3 w-3" />
          </button>
          <button
            type="button"
            onClick={() => setWordWrap((w) => !w)}
            aria-pressed={wordWrap}
            aria-label="Toggle word wrap"
            title="Toggle word wrap"
            className={cn(
              'ml-1 flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-medium transition-colors',
              wordWrap
                ? 'bg-accent-blue/15 text-accent-blue'
                : 'text-text-muted hover:bg-bg-tertiary hover:text-text-primary'
            )}
          >
            <WrapText className="h-3 w-3" />
            Wrap
          </button>
        </div>
      </div>

      <div
        ref={scrollContainerRef}
        className={cn(
          'max-h-[380px] overflow-y-auto font-mono leading-6',
          wordWrap ? 'overflow-x-hidden' : 'overflow-x-auto'
        )}
        style={{
          fontSize: `${fontSize}px`,
          fontVariantLigatures: 'none',
          fontFeatureSettings: '"liga" 0, "calt" 0',
        }}
      >
        <div className="py-2">
          {lines.map((line, idx) => {
            const lineNum = idx + 1;
            const isActive = !syncUnavailable && activeLine !== null && lineNum === activeLine;
            return (
              <div
                key={lineNum}
                ref={isActive ? activeLineRef : undefined}
                className={cn(
                  'flex items-start px-3 transition-colors duration-150',
                  isActive
                    ? 'border-l-2 border-accent-blue bg-accent-blue/15 font-medium text-text-primary'
                    : 'border-l-2 border-transparent text-text-secondary'
                )}
              >
                <span className="mr-4 w-6 shrink-0 select-none text-right text-text-muted">
                  {lineNum}
                </span>
                <pre className={wordWrap ? 'whitespace-pre-wrap break-words' : 'whitespace-pre'}>
                  {line || ' '}
                </pre>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
