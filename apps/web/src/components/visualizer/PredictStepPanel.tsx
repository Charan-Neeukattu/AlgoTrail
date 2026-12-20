import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, HelpCircle, XCircle } from 'lucide-react';
import type { StepFrame } from '@algovision/engine';
import { generateStepChallenge } from '@/lib/educationalUtils';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';

export function PredictStepPanel({
  currentFrame,
  nextFrame,
  onAdvance,
}: {
  currentFrame: StepFrame;
  nextFrame: StepFrame | undefined;
  onAdvance: () => void;
}) {
  const challenge = useMemo(
    () => generateStepChallenge(currentFrame, nextFrame),
    [currentFrame, nextFrame]
  );

  const [selected, setSelected] = useState<string | null>(null);
  const [stats, setStats] = useState({ correct: 0, total: 0 });

  useEffect(() => {
    setSelected(null);
  }, [currentFrame.stepIndex]);

  if (!challenge) {
    return (
      <div className="rounded-lg border border-border-subtle bg-bg-primary/50 p-3 text-xs text-text-muted">
        Reached final step — reset or scrub backward to practice predicting next steps.
      </div>
    );
  }

  const handlePick = (opt: string) => {
    if (selected !== null) return;
    setSelected(opt);
    setStats((s) => ({
      correct: s.correct + (opt === challenge.correctAnswer ? 1 : 0),
      total: s.total + 1,
    }));
  };

  const isCorrect = selected === challenge.correctAnswer;

  return (
    <div className="space-y-2.5 rounded-xl border border-accent-violet/35 bg-accent-violet/5 p-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent-violet">
          <HelpCircle className="h-3.5 w-3.5" />
          Predict the Next Step
        </span>
        {stats.total > 0 && (
          <Badge variant="cyan">
            Accuracy: {stats.correct}/{stats.total}
          </Badge>
        )}
      </div>

      <p className="text-xs font-medium text-text-primary">{challenge.question}</p>

      <div className="flex flex-wrap gap-1.5">
        {challenge.options.map((opt) => {
          const pickedThis = selected === opt;
          const isAnswer = opt === challenge.correctAnswer;
          let cls = 'border-border-strong bg-bg-secondary text-text-primary hover:border-accent-violet/50';
          if (selected !== null) {
            if (isAnswer) cls = 'border-accent-emerald bg-accent-emerald/20 text-accent-emerald';
            else if (pickedThis) cls = 'border-accent-rose bg-accent-rose/20 text-accent-rose';
          }
          return (
            <button
              key={opt}
              type="button"
              disabled={selected !== null}
              onClick={() => handlePick(opt)}
              className={`rounded-md border px-2.5 py-1 font-mono text-xs transition-colors ${cls}`}
            >
              {opt}
            </button>
          );
        })}
      </div>

      {selected !== null && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border-subtle pt-2 text-xs">
          <span className={isCorrect ? 'inline-flex items-center gap-1 text-accent-emerald' : 'inline-flex items-center gap-1 text-accent-rose'}>
            {isCorrect ? <CheckCircle2 className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5" />}
            {isCorrect ? 'Correct!' : `Expected: ${challenge.correctAnswer}`}
          </span>
          <Button size="sm" variant="secondary" onClick={onAdvance}>
            Advance to Step #{currentFrame.stepIndex + 2} →
          </Button>
        </div>
      )}
    </div>
  );
}
