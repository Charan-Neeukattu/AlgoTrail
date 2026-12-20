import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Clock, GraduationCap, Pause, Play, RotateCcw, XCircle } from 'lucide-react';
import { ALGORITHM_CATALOG, getAlgorithmById } from '@algovision/engine';
import { useAppStore } from '@/store/useAppStore';
import { Card } from '@/components/ui/Card';
import { Badge, difficultyVariant } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';

interface QuizQuestion {
  id: string;
  algoId: string;
  title: string;
  kind: 'Complexity' | 'Output Prediction' | 'Debugging';
  prompt: string;
  options: string[];
  answer: string;
  explanation: string;
}

export function InterviewPrepPage() {
  const { revisionList, completedIds } = useAppStore();

  // Timed Problem-Solving Session
  const [durationMin, setDurationMin] = useState(25);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [timerRunning, setTimerRunning] = useState(false);

  useEffect(() => {
    if (!timerRunning) return;
    if (secondsLeft <= 0) {
      setTimerRunning(false);
      return;
    }
    const id = window.setInterval(() => setSecondsLeft((s) => Math.max(0, s - 1)), 1000);
    return () => window.clearInterval(id);
  }, [timerRunning, secondsLeft]);

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  // Quiz derived from verified catalog data
  const questions = useMemo<QuizQuestion[]>(() => {
    const qs: QuizQuestion[] = [];
    const sampleIds = ['fibonacci', 'knapsack-01', 'binary-search', 'kmp-pattern-search', 'dijkstra-shortest-path', 'valid-parentheses'];
    for (const id of sampleIds) {
      const algo = getAlgorithmById(id);
      if (!algo) continue;
      const app = algo.approaches[algo.approaches.length - 1]!;
      const distractors = ['O(n²)', 'O(2^n)', 'O(1)', 'O(n log n)', 'O(n · W)', 'O(log n)', 'O(n + m)']
        .filter((c) => c !== app.timeComplexity)
        .slice(0, 3);
      qs.push({
        id: `q-comp-${algo.id}`,
        algoId: algo.id,
        title: algo.title,
        kind: 'Complexity',
        prompt: `What is the theoretical time complexity of "${app.name}" for ${algo.title}?`,
        options: [app.timeComplexity, ...distractors].sort(),
        answer: app.timeComplexity,
        explanation: app.complexityExplanation,
      });

      if (algo.examples[0]) {
        qs.push({
          id: `q-out-${algo.id}`,
          algoId: algo.id,
          title: algo.title,
          kind: 'Output Prediction',
          prompt: `For ${algo.title} with ${algo.examples[0].input}, what is the expected output?`,
          options: Array.from(new Set([algo.examples[0].output, '0', '-1', 'false'])).slice(0, 4),
          answer: algo.examples[0].output,
          explanation: algo.examples[0].explanation,
        });
      }
    }
    return qs;
  }, []);

  const [qIdx, setQIdx] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState({ correct: 0, total: 0 });
  const currentQ = questions[qIdx % questions.length]!;

  const nextProblems = ALGORITHM_CATALOG.filter((a) => !completedIds.includes(a.id)).slice(0, 4);

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
      <div>
        <div className="flex items-center gap-2">
          <GraduationCap className="h-5 w-5 text-accent-emerald" />
          <h1 className="text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">
            Interview Preparation Mode
          </h1>
        </div>
        <p className="mt-1 text-sm text-text-secondary">
          Practice timed problem-solving sessions, complexity & output quizzes, and review your
          personalized revision queue.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Timed Session */}
        <Card className="p-6 lg:col-span-5">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-text-primary">
              <Clock className="h-4 w-4 text-accent-cyan" />
              Timed Interview Session
            </span>
            <select
              aria-label="Session duration"
              value={durationMin}
              onChange={(e) => {
                const m = Number(e.target.value);
                setDurationMin(m);
                setTimerRunning(false);
                setSecondsLeft(m * 60);
              }}
              className="rounded border border-border-strong bg-bg-tertiary px-2 py-1 text-xs text-text-primary"
            >
              <option value={15}>15 min</option>
              <option value={25}>25 min</option>
              <option value={45}>45 min</option>
            </select>
          </div>

          <div className="my-6 text-center font-mono text-5xl font-bold tracking-tight text-text-primary">
            {mins}:{secs}
          </div>

          <div className="flex justify-center gap-2">
            <Button onClick={() => setTimerRunning((r) => !r)}>
              {timerRunning ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              <span>{timerRunning ? 'Pause' : 'Start Timer'}</span>
            </Button>
            <Button
              variant="secondary"
              onClick={() => {
                setTimerRunning(false);
                setSecondsLeft(durationMin * 60);
              }}
            >
              <RotateCcw className="h-4 w-4" />
              Reset
            </Button>
          </div>

          <div className="mt-6 border-t border-border-subtle pt-4">
            <p className="mb-2 text-xs font-semibold text-text-muted">Suggested Practice Problems</p>
            <div className="space-y-1.5">
              {nextProblems.map((p) => (
                <Link
                  key={p.id}
                  to={`/workspace/${p.id}`}
                  className="flex items-center justify-between rounded-lg border border-border-subtle bg-bg-primary/50 px-3 py-2 text-xs hover:border-accent-blue/40"
                >
                  <span className="font-medium text-text-primary">{p.title}</span>
                  <Badge variant={difficultyVariant(p.difficulty)}>{p.difficulty}</Badge>
                </Link>
              ))}
            </div>
          </div>
        </Card>

        {/* Interactive Quiz */}
        <Card className="flex flex-col justify-between p-6 lg:col-span-7">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Badge variant="violet">{currentQ.kind}</Badge>
                <span className="text-xs text-text-muted">{currentQ.title}</span>
              </div>
              <Badge variant="cyan">
                Score: {score.correct}/{score.total}
              </Badge>
            </div>

            <h2 className="mt-4 text-base font-semibold text-text-primary">{currentQ.prompt}</h2>

            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              {currentQ.options.map((opt) => {
                const isAnswer = opt === currentQ.answer;
                const isPicked = picked === opt;
                let cls = 'border-border-strong bg-bg-primary/50 hover:border-accent-blue/50';
                if (picked !== null) {
                  if (isAnswer) cls = 'border-accent-emerald bg-accent-emerald/15 text-accent-emerald';
                  else if (isPicked) cls = 'border-accent-rose bg-accent-rose/15 text-accent-rose';
                }
                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={picked !== null}
                    onClick={() => {
                      setPicked(opt);
                      setScore((s) => ({
                        correct: s.correct + (opt === currentQ.answer ? 1 : 0),
                        total: s.total + 1,
                      }));
                    }}
                    className={`rounded-lg border p-3 text-left font-mono text-xs transition-colors ${cls}`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>

            {picked !== null && (
              <div className="mt-4 rounded-lg border border-border-subtle bg-bg-primary/50 p-3 text-xs">
                <div className="mb-1 flex items-center gap-1.5 font-semibold">
                  {picked === currentQ.answer ? (
                    <span className="inline-flex items-center gap-1 text-accent-emerald">
                      <CheckCircle2 className="h-4 w-4" /> Correct!
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-accent-rose">
                      <XCircle className="h-4 w-4" /> Answer: {currentQ.answer}
                    </span>
                  )}
                </div>
                <p className="text-text-secondary">{currentQ.explanation}</p>
              </div>
            )}
          </div>

          <div className="mt-6 flex items-center justify-between border-t border-border-subtle pt-4">
            <Link to={`/workspace/${currentQ.algoId}`} className="text-xs font-medium text-accent-cyan hover:underline">
              Open {currentQ.title} in Workspace →
            </Link>
            <Button
              size="sm"
              onClick={() => {
                setPicked(null);
                setQIdx((i) => i + 1);
              }}
            >
              Next Question →
            </Button>
          </div>
        </Card>
      </div>

      {/* Personalized Revision Recommendations */}
      <Card className="p-5">
        <h2 className="text-sm font-semibold text-text-primary">
          Revision Queue ({revisionList.length} items)
        </h2>
        {revisionList.length === 0 ? (
          <p className="mt-1 text-xs text-text-muted">
            Mark algorithms for revision inside the Workspace to build your personalized review queue.
          </p>
        ) : (
          <div className="mt-3 grid gap-2 sm:grid-cols-3">
            {revisionList.map((item) => {
              const algo = getAlgorithmById(item.algoId);
              if (!algo) return null;
              return (
                <Link
                  key={item.algoId}
                  to={`/workspace/${algo.id}`}
                  className="flex items-center justify-between rounded-lg border border-border-subtle bg-bg-primary/40 px-3 py-2 text-xs hover:border-border-strong"
                >
                  <span className="font-medium text-text-primary">{algo.title}</span>
                  <Badge variant={item.confidence === 'low' ? 'rose' : item.confidence === 'medium' ? 'amber' : 'emerald'}>
                    {item.confidence}
                  </Badge>
                </Link>
              );
            })}
          </div>
        )}
      </Card>
    </div>
  );
}
