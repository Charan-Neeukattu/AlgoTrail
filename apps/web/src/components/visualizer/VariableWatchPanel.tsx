import type { StepFrame } from '@algovision/engine';
import { Badge } from '@/components/ui/Badge';

export function VariableWatchPanel({ frame }: { frame: StepFrame }) {
  const entries = Object.entries(frame.variables);
  const prevVars = frame.previousVariables;

  return (
    <div className="space-y-3">
      <div className="rounded-lg border border-border-subtle bg-bg-primary/60 p-3">
        <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-accent-cyan">
            Step {frame.stepIndex + 1}
            {frame.loopIteration ? ` · Iter ${frame.loopIteration}` : ''} Explanation
          </p>
          {frame.eventType && <Badge variant="blue">{frame.eventType}</Badge>}
        </div>
        <p className="text-xs leading-relaxed text-text-primary" aria-live="polite">
          {frame.explanation}
        </p>

        {(frame.condition || frame.calculation) && (
          <div className="mt-2 flex flex-wrap items-center gap-2 border-t border-border-subtle/70 pt-2 text-[11px]">
            {frame.condition && (
              <span
                className={`inline-flex items-center gap-1 rounded px-2 py-0.5 font-mono ${
                  frame.condition.result
                    ? 'bg-accent-emerald/15 text-accent-emerald'
                    : 'bg-accent-rose/15 text-accent-rose'
                }`}
              >
                cond: {frame.condition.expression} → {String(frame.condition.result)}
              </span>
            )}
            {frame.calculation && (
              <span className="inline-flex items-center rounded bg-bg-tertiary px-2 py-0.5 font-mono text-text-primary">
                calc: {frame.calculation}
              </span>
            )}
          </div>
        )}
      </div>

      <div>
        <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-text-muted">
          Variables & Memory State
        </p>
        {entries.length === 0 ? (
          <p className="text-xs text-text-muted">No active variables in this frame.</p>
        ) : (
          <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
            {entries.map(([key, val]) => {
              const prevVal = prevVars?.[key];
              const changed = prevVars !== undefined && prevVal !== val;
              return (
                <div
                  key={key}
                  className={`flex items-center justify-between rounded-md border px-2.5 py-1.5 font-mono text-xs transition-colors ${
                    changed
                      ? 'border-accent-cyan/60 bg-accent-cyan/10'
                      : 'border-border-subtle bg-bg-tertiary/60'
                  }`}
                >
                  <span className="truncate text-text-muted">{key}</span>
                  <span className="ml-2 font-semibold text-text-primary">
                    {changed && prevVal !== undefined ? (
                      <>
                        <span className="mr-1 text-[10px] font-normal text-text-muted line-through">
                          {prevVal === null ? 'null' : String(prevVal)}
                        </span>
                        {val === null ? 'null' : String(val)}
                      </>
                    ) : val === null ? (
                      'null'
                    ) : (
                      String(val)
                    )}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {frame.memory?.callStack && frame.memory.callStack.length > 0 && (
        <div>
          <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-text-muted">
            Recursion Call Stack
          </p>
          <div className="space-y-1">
            {frame.memory.callStack.map((call, idx) => (
              <div
                key={idx}
                className="rounded border border-border-subtle bg-bg-primary/50 px-2.5 py-1 font-mono text-[11px] text-text-secondary"
              >
                {call.fn}({call.args})
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
