import { useMemo, useState } from 'react';
import { SceneShell } from './SceneShell';
import { useScenePlayback, type ProblemSceneProps } from './types';

export function BookAllocationScene({ parsedInput, onGoToLayer }: ProblemSceneProps) {
  const pages = useMemo(
    () =>
      Array.isArray(parsedInput.pages) && parsedInput.pages.length > 0
        ? (parsedInput.pages as number[])
        : [12, 34, 67, 90],
    [parsedInput.pages]
  );
  const students = typeof parsedInput.students === 'number' && parsedInput.students >= 1
    ? parsedInput.students
    : 2;

  const minCap = Math.max(...pages);
  const maxCap = pages.reduce((a, b) => a + b, 0);
  const [pageCap, setPageCap] = useState<number>(() => Math.min(113, maxCap));

  const simulation = useMemo(() => {
    const groups: number[][] = [[]];
    const steps: Array<{ bookIdx: number; groups: number[][]; msg: string }> = [
      {
        bookIdx: -1,
        groups: [[]],
        msg: `Assign contiguous books [${pages.join(', ')}] to <= ${students} students with max ${pageCap} pages/student.`,
      },
    ];

    let curSum = 0;
    pages.forEach((p, idx) => {
      if (curSum + p > pageCap) {
        groups.push([p]);
        curSum = p;
        steps.push({
          bookIdx: idx,
          groups: groups.map((g) => [...g]),
          msg: `Book #${idx + 1} (${p}p) exceeds cap ${pageCap} for Student #${groups.length - 1} -> start Student #${groups.length}!`,
        });
      } else {
        groups[groups.length - 1]!.push(p);
        curSum += p;
        steps.push({
          bookIdx: idx,
          groups: groups.map((g) => [...g]),
          msg: `Give Book #${idx + 1} (${p}p) to Student #${groups.length} (workload = ${curSum}/${pageCap}).`,
        });
      }
    });

    const feasible = students <= pages.length && groups.length <= students;
    return { steps, groupsNeeded: groups.length, feasible };
  }, [pages, pageCap, students]);

  const playback = useScenePlayback(simulation.steps.length, 750);
  const frame = simulation.steps[playback.step] ?? simulation.steps[0]!;

  return (
    <SceneShell
      title="Book Allocation — Contiguous Student Workloads"
      subtitle={`Allocate ${pages.length} books contiguously across ${students} students minimizing max workload.`}
      step={playback.step}
      totalSteps={simulation.steps.length}
      isPlaying={playback.isPlaying}
      onTogglePlay={playback.togglePlay}
      onPrev={playback.prev}
      onNext={playback.next}
      onReset={playback.reset}
      onGoToLayer={onGoToLayer}
      explanation={
        playback.step === simulation.steps.length - 1
          ? `${
              simulation.feasible
                ? `VALID: Used ${simulation.groupsNeeded} <= ${students} students with max ${pageCap} pages. Try lowering the cap to minimize further!`
                : `INVALID: Needed ${simulation.groupsNeeded} students (> ${students}). Increase max pages cap.`
            }`
          : frame.msg
      }
      controls={
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="min-w-[200px] flex-1">
            <div className="mb-1 flex items-center justify-between text-xs">
              <label htmlFor="book-cap-slider" className="font-semibold text-text-primary">
                Max Pages / Student <span className="font-mono text-accent-cyan">{pageCap}</span>
              </label>
              <span className="font-mono text-[11px] text-text-muted">{minCap} .. {maxCap}</span>
            </div>
            <input
              id="book-cap-slider"
              type="range"
              min={minCap}
              max={maxCap}
              value={pageCap}
              onChange={(e) => {
                setPageCap(Number(e.target.value));
                playback.reset();
              }}
              className="w-full accent-violet-400"
            />
          </div>
          <div
            className={`rounded-md px-2.5 py-1 font-mono text-xs font-semibold ${
              simulation.feasible
                ? 'border border-accent-emerald/35 bg-accent-emerald/15 text-accent-emerald'
                : 'border border-accent-rose/35 bg-accent-rose/15 text-accent-rose'
            }`}
          >
            Students Needed: {simulation.groupsNeeded} / {students}
          </div>
        </div>
      }
    >
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {frame.groups.map((grp, sIdx) => {
          const sum = grp.reduce((a, b) => a + b, 0);
          const overStudents = sIdx >= students;
          return (
            <div
              key={sIdx}
              className={`rounded-lg border p-3 ${
                overStudents
                  ? 'border-accent-rose/40 bg-accent-rose/10'
                  : 'border-border-subtle bg-bg-secondary/80'
              }`}
            >
              <div className="mb-2 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {/* Student icon SVG */}
                  <svg viewBox="0 0 24 24" className="h-5 w-5 text-accent-cyan" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="7" r="4" />
                    <path d="M5 21v-2a7 7 0 0 1 14 0v2" />
                  </svg>
                  <span className="text-xs font-semibold text-text-primary">
                    Student #{sIdx + 1}
                  </span>
                </div>
                <span className="font-mono text-xs font-bold text-accent-cyan">
                  {sum}/{pageCap}p
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {grp.length === 0 ? (
                  <span className="text-[11px] text-text-muted">Waiting for books...</span>
                ) : (
                  grp.map((p, bIdx) => (
                    <div
                      key={bIdx}
                      className="rounded border border-accent-blue/35 bg-accent-blue/15 px-2 py-1 font-mono text-xs font-semibold text-text-primary"
                    >
                      {p}p
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>
    </SceneShell>
  );
}
