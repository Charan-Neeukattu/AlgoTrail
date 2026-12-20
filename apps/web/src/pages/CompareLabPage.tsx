import { useEffect, useMemo, useState } from 'react';
import { Play, Pause, RotateCcw, SkipBack, SkipForward, GitCompare } from 'lucide-react';
import { getAlgorithmById, normalizeTrace } from '@algovision/engine';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { VisualizerCanvas } from '@/components/visualizer/VisualizerCanvas';

type PresetId = 'sorting' | 'two-sum' | 'fibonacci' | 'binary-search';

export function CompareLabPage() {
  const [preset, setPreset] = useState<PresetId>('sorting');
  const [rawArray, setRawArray] = useState('38, 27, 43, 3, 9, 82, 10');
  const [rawTarget, setRawTarget] = useState('9');
  const [rawN, setRawN] = useState('8');
  const [stepIdx, setStepIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const runners = useMemo(() => {
    if (preset === 'sorting') {
      const parsed = rawArray
        .split(',')
        .map((s) => Number(s.trim()))
        .filter((n) => Number.isInteger(n))
        .slice(0, 10);
      const nums = parsed.length >= 2 ? parsed : [38, 27, 43, 3, 9, 82, 10];
      return ['bubble-sort', 'merge-sort', 'quick-sort'].map((id) => {
        const algo = getAlgorithmById(id)!;
        const app = algo.approaches[0]!;
        const trace = normalizeTrace(app.generateTrace({ nums }));
        return { title: algo.title, approach: app, trace, preferBars: true };
      });
    }

    if (preset === 'two-sum') {
      const parsed = rawArray
        .split(',')
        .map((s) => Number(s.trim()))
        .filter((n) => Number.isInteger(n))
        .slice(0, 10);
      const nums = parsed.length >= 2 ? parsed : [2, 7, 11, 15, 3, 6];
      const target = Number.isInteger(Number(rawTarget)) ? Number(rawTarget) : 9;
      const algo = getAlgorithmById('two-sum')!;
      return algo.approaches.map((app) => ({
        title: algo.title,
        approach: app,
        trace: normalizeTrace(app.generateTrace({ nums, target })),
        preferBars: false,
      }));
    }

    if (preset === 'fibonacci') {
      const n = Math.max(2, Math.min(14, Number(rawN) || 8));
      const algo = getAlgorithmById('fibonacci')!;
      return algo.approaches.map((app) => ({
        title: algo.title,
        approach: app,
        trace: normalizeTrace(app.generateTrace({ n })),
        preferBars: false,
      }));
    }

    const parsed = rawArray
      .split(',')
      .map((s) => Number(s.trim()))
      .filter((n) => Number.isInteger(n))
      .slice(0, 12);
    const nums = parsed.length >= 2 ? [...parsed].sort((a, b) => a - b) : [1, 2, 4, 4, 7, 9, 12];
    const target = Number.isInteger(Number(rawTarget)) ? Number(rawTarget) : 4;
    return ['binary-search', 'lower-bound'].map((id) => {
      const algo = getAlgorithmById(id)!;
      const app = algo.approaches[0]!;
      return {
        title: algo.title,
        approach: app,
        trace: normalizeTrace(app.generateTrace({ nums, target })),
        preferBars: false,
      };
    });
  }, [preset, rawArray, rawTarget, rawN]);

  const maxSteps = Math.max(...runners.map((r) => r.trace.frames.length));

  useEffect(() => {
    setStepIdx(0);
    setIsPlaying(false);
  }, [preset, rawArray, rawTarget, rawN]);

  useEffect(() => {
    if (!isPlaying) return;
    if (stepIdx >= maxSteps - 1) {
      setIsPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => setStepIdx((s) => s + 1), 550);
    return () => window.clearTimeout(timer);
  }, [isPlaying, stepIdx, maxSteps]);

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <GitCompare className="h-5 w-5 text-accent-cyan" />
            <h1 className="text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">
              Algorithm Comparison Laboratory
            </h1>
          </div>
          <p className="mt-1 text-sm text-text-secondary">
            Run multiple algorithms or approaches side-by-side on identical inputs and compare
            synchronized dry runs, observed operation counts, and theoretical Big-O complexity.
          </p>
        </div>
      </div>

      {/* Controls */}
      <Card className="p-4">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: 'sorting', label: 'Bubble vs Merge vs Quick Sort' },
                { id: 'two-sum', label: 'Two Sum: Brute vs Hash Map' },
                { id: 'fibonacci', label: 'Fibonacci: Tabulation vs O(1)' },
                { id: 'binary-search', label: 'Binary Search vs Lower Bound' },
              ] as const
            ).map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setPreset(p.id)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                  preset === p.id
                    ? 'border-accent-blue bg-accent-blue/15 text-accent-blue'
                    : 'border-border-subtle bg-bg-primary text-text-secondary hover:border-border-strong'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {preset === 'fibonacci' ? (
              <input
                type="number"
                min={2}
                max={14}
                value={rawN}
                onChange={(e) => setRawN(e.target.value)}
                aria-label="Fibonacci n"
                className="h-8 w-24 rounded border border-border-strong bg-bg-primary px-2 font-mono text-xs text-text-primary"
              />
            ) : (
              <>
                <input
                  type="text"
                  value={rawArray}
                  onChange={(e) => setRawArray(e.target.value)}
                  aria-label="Shared input array"
                  className="h-8 w-52 rounded border border-border-strong bg-bg-primary px-2 font-mono text-xs text-text-primary"
                />
                {(preset === 'two-sum' || preset === 'binary-search') && (
                  <input
                    type="number"
                    value={rawTarget}
                    onChange={(e) => setRawTarget(e.target.value)}
                    aria-label="Target"
                    className="h-8 w-20 rounded border border-border-strong bg-bg-primary px-2 font-mono text-xs text-text-primary"
                  />
                )}
              </>
            )}
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border-subtle pt-3">
          <div className="flex items-center gap-1.5">
            <Button
              variant="secondary"
              size="icon"
              onClick={() => {
                setIsPlaying(false);
                setStepIdx(0);
              }}
              aria-label="Reset comparison"
            >
              <RotateCcw className="h-4 w-4" />
            </Button>
            <Button
              variant="secondary"
              size="icon"
              disabled={stepIdx <= 0}
              onClick={() => {
                setIsPlaying(false);
                setStepIdx((s) => Math.max(0, s - 1));
              }}
              aria-label="Previous step"
            >
              <SkipBack className="h-4 w-4" />
            </Button>
            <Button onClick={() => setIsPlaying((p) => !p)}>
              {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              <span>{isPlaying ? 'Pause' : 'Play All'}</span>
            </Button>
            <Button
              variant="secondary"
              size="icon"
              disabled={stepIdx >= maxSteps - 1}
              onClick={() => {
                setIsPlaying(false);
                setStepIdx((s) => Math.min(maxSteps - 1, s + 1));
              }}
              aria-label="Next step"
            >
              <SkipForward className="h-4 w-4" />
            </Button>
          </div>
          <span className="font-mono text-xs text-text-muted">
            Global Step {stepIdx + 1} / {maxSteps}
          </span>
        </div>
      </Card>

      {/* Side-by-Side Visualizations */}
      <div className={`grid gap-4 ${runners.length === 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-2'}`}>
        {runners.map((r) => {
          const frame = r.trace.frames[Math.min(stepIdx, r.trace.frames.length - 1)]!;
          const finished = stepIdx >= r.trace.frames.length - 1;
          return (
            <Card key={`${r.title}-${r.approach.id}`} className="flex flex-col justify-between p-4">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-sm font-semibold text-text-primary">{r.title}</h2>
                  <Badge variant={finished ? 'emerald' : 'blue'}>
                    {finished ? 'Finished' : `Step ${frame.stepIndex + 1}/${r.trace.frames.length}`}
                  </Badge>
                </div>
                <p className="mt-0.5 text-xs text-text-muted">{r.approach.name}</p>

                <div className="mt-2 flex flex-wrap gap-1.5 font-mono text-[11px]">
                  <Badge variant="cyan">Time: {r.approach.timeComplexity}</Badge>
                  <Badge variant="violet">Space: {r.approach.spaceComplexity}</Badge>
                  <Badge>Ops: {r.trace.metrics?.operations ?? 0}</Badge>
                  <Badge>Cmp: {r.trace.metrics?.comparisons ?? 0}</Badge>
                </div>

                <div className="mt-3 rounded-lg border border-border-subtle bg-bg-primary/50 p-3">
                  <VisualizerCanvas frame={frame} preferBars={r.preferBars} />
                </div>
              </div>

              <p className="mt-3 rounded bg-bg-primary/40 px-2.5 py-1.5 text-xs text-text-secondary">
                {frame.explanation}
              </p>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
