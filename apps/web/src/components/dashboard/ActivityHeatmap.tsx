import { useMemo, useState } from 'react';
import type { DashboardActivityDay } from '@/services/learningApi';
import { cn } from '@/lib/cn';

interface ActivityHeatmapProps {
  activity: DashboardActivityDay[];
  timezone: string;
}

type RangeMode = '6m' | '12m';

interface HeatCell {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
  dayOfWeek: number; // 0=Sun..6=Sat
  isFuture: boolean;
  detail?: DashboardActivityDay;
}

const MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function getIntensityLevel(count: number): 0 | 1 | 2 | 3 | 4 {
  if (count <= 0) return 0;
  if (count === 1) return 1;
  if (count <= 3) return 2;
  if (count <= 5) return 3;
  return 4;
}

function formatTodayInTz(tz: string): string {
  try {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: tz,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date());
  } catch {
    return new Date().toISOString().slice(0, 10);
  }
}

function parseIsoUtc(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(Date.UTC(y!, m! - 1, d!));
}

function formatHumanDate(iso: string): string {
  const d = parseIsoUtc(iso);
  return d.toLocaleDateString('en-US', {
    timeZone: 'UTC',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

const LEVEL_CLASSES: Record<0 | 1 | 2 | 3 | 4, string> = {
  0: 'bg-bg-tertiary/55 border border-border-subtle/75',
  1: 'bg-[#cbe3d6] dark:bg-[#1b3b2d] border border-[#b4d6c4] dark:border-[#25523e]',
  2: 'bg-[#86bfa2] dark:bg-[#245c46] border border-[#6eaf8e] dark:border-[#2f755a]',
  3: 'bg-[#3d8b6a] dark:bg-[#358665] border border-[#2f7356] dark:border-[#43a37c]',
  4: 'bg-[#245c46] dark:bg-[#52b788] border border-[#1a4534] dark:border-[#6dd0a2]',
};

export function ActivityHeatmap({ activity, timezone }: ActivityHeatmapProps) {
  const [range, setRange] = useState<RangeMode>('6m');
  const [activeCell, setActiveCell] = useState<HeatCell | null>(null);

  const todayIso = useMemo(() => formatTodayInTz(timezone), [timezone]);

  const { weeks, monthLabels, totalInRange } = useMemo(() => {
    const byDate = new Map(activity.map((a) => [a.date, a]));
    const weeksCount = range === '6m' ? 26 : 52;
    const todayDate = parseIsoUtc(todayIso);
    const todayDow = todayDate.getUTCDay(); // 0=Sun..6=Sat

    // End of grid = Saturday of current week; start = Sunday (weeksCount - 1) weeks earlier
    const gridEnd = new Date(todayDate);
    gridEnd.setUTCDate(todayDate.getUTCDate() + (6 - todayDow));

    const totalDays = weeksCount * 7;
    const gridStart = new Date(gridEnd);
    gridStart.setUTCDate(gridEnd.getUTCDate() - (totalDays - 1));

    const cols: HeatCell[][] = [];
    const labels: Array<{ weekIdx: number; label: string }> = [];
    let lastMonth = -1;
    let total = 0;

    for (let w = 0; w < weeksCount; w++) {
      const col: HeatCell[] = [];
      for (let d = 0; d < 7; d++) {
        const cur = new Date(gridStart);
        cur.setUTCDate(gridStart.getUTCDate() + w * 7 + d);
        const iso = cur.toISOString().slice(0, 10);
        const isFuture = iso > todayIso;
        const detail = byDate.get(iso);
        const count = isFuture ? 0 : (detail?.count ?? 0);
        if (!isFuture) total += count;

        if (d === 0) {
          const m = cur.getUTCMonth();
          if (m !== lastMonth) {
            labels.push({ weekIdx: w, label: MONTH_SHORT[m]! });
            lastMonth = m;
          }
        }

        col.push({
          date: iso,
          count,
          level: getIntensityLevel(count),
          dayOfWeek: d,
          isFuture,
          detail,
        });
      }
      cols.push(col);
    }

    return { weeks: cols, monthLabels: labels, totalInRange: total };
  }, [activity, range, todayIso]);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="text-xs text-text-secondary">
          <span className="font-mono font-semibold text-text-primary">{totalInRange}</span>{' '}
          {totalInRange === 1 ? 'activity' : 'activities'} in the last{' '}
          {range === '6m' ? '6 months' : '12 months'}{' '}
          <span className="text-text-muted">({timezone})</span>
        </div>

        <div
          role="group"
          aria-label="Heatmap time range"
          className="inline-flex rounded-md border border-border-subtle bg-bg-secondary p-0.5 text-[11px]"
        >
          <button
            type="button"
            onClick={() => setRange('6m')}
            aria-pressed={range === '6m'}
            className={cn(
              'rounded px-2 py-0.5 font-medium transition-colors',
              range === '6m'
                ? 'bg-[var(--accent-primary)] text-white'
                : 'text-text-secondary hover:text-text-primary'
            )}
          >
            6 Months
          </button>
          <button
            type="button"
            onClick={() => setRange('12m')}
            aria-pressed={range === '12m'}
            className={cn(
              'rounded px-2 py-0.5 font-medium transition-colors',
              range === '12m'
                ? 'bg-[var(--accent-primary)] text-white'
                : 'text-text-secondary hover:text-text-primary'
            )}
          >
            12 Months
          </button>
        </div>
      </div>

      {/* Scrollable crisp grid */}
      <div className="overflow-x-auto pb-1">
        <div className="inline-flex flex-col gap-1">
          {/* Month labels row */}
          <div className="flex items-center pl-7 text-[10px] text-text-muted">
            <div
              className="relative h-4"
              style={{ width: `${weeks.length * 14 - 3}px` }}
            >
              {monthLabels.map((m) => (
                <span
                  key={`${m.weekIdx}-${m.label}`}
                  className="absolute top-0 whitespace-nowrap"
                  style={{ left: `${m.weekIdx * 14}px` }}
                >
                  {m.label}
                </span>
              ))}
            </div>
          </div>

          <div className="flex items-start gap-1.5">
            {/* Weekday labels */}
            <div className="grid grid-rows-7 gap-[3px] pr-1 text-[10px] leading-[11px] text-text-muted">
              <span className="h-[11px]" />
              <span className="h-[11px]">Mon</span>
              <span className="h-[11px]" />
              <span className="h-[11px]">Wed</span>
              <span className="h-[11px]" />
              <span className="h-[11px]">Fri</span>
              <span className="h-[11px]" />
            </div>

            {/* Week columns */}
            <div
              role="grid"
              aria-label="Learning activity contribution heatmap"
              className="flex gap-[3px]"
            >
              {weeks.map((week, wIdx) => (
                <div key={wIdx} role="row" className="grid grid-rows-7 gap-[3px]">
                  {week.map((cell) => {
                    if (cell.isFuture) {
                      return (
                        <div
                          key={cell.date}
                          aria-hidden="true"
                          className="h-[11px] w-[11px] rounded-[2px] opacity-0"
                        />
                      );
                    }
                    const label = `${formatHumanDate(cell.date)}: ${
                      cell.count === 0
                        ? 'No recorded activity'
                        : `${cell.count} ${cell.count === 1 ? 'activity' : 'activities'}`
                    }`;

                    return (
                      <button
                        key={cell.date}
                        type="button"
                        role="gridcell"
                        aria-label={label}
                        title={label}
                        onMouseEnter={() => setActiveCell(cell)}
                        onFocus={() => setActiveCell(cell)}
                        onMouseLeave={() => setActiveCell((prev) => (prev?.date === cell.date ? null : prev))}
                        onBlur={() => setActiveCell((prev) => (prev?.date === cell.date ? null : prev))}
                        className={cn(
                          'h-[11px] w-[11px] rounded-[2px] transition-transform focus:outline-none focus:ring-1 focus:ring-[var(--accent-primary)] focus:ring-offset-1',
                          LEVEL_CLASSES[cell.level]
                        )}
                      />
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Footer: Date-specific live readout + 5-level legend */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border-subtle pt-2 text-[11px]">
        <div className="min-h-[18px] text-text-secondary" aria-live="polite">
          {activeCell ? (
            <span>
              <strong className="font-medium text-text-primary">
                {formatHumanDate(activeCell.date)}
              </strong>{' '}
              —{' '}
              {activeCell.count === 0 ? (
                'No activity'
              ) : (
                <>
                  {activeCell.count} {activeCell.count === 1 ? 'activity' : 'activities'}
                  {activeCell.detail && (
                    <span className="text-text-muted">
                      {' '}
                      ({[
                        activeCell.detail.problem_completed > 0 &&
                          `${activeCell.detail.problem_completed} completed`,
                        activeCell.detail.solution_submitted > 0 &&
                          `${activeCell.detail.solution_submitted} submitted`,
                        activeCell.detail.stage_completed > 0 &&
                          `${activeCell.detail.stage_completed} stage${activeCell.detail.stage_completed > 1 ? 's' : ''}`,
                        activeCell.detail.revision_completed > 0 &&
                          `${activeCell.detail.revision_completed} revised`,
                      ]
                        .filter(Boolean)
                        .join(', ') || 'recorded'})
                    </span>
                  )}
                </>
              )}
            </span>
          ) : (
            <span className="text-text-muted">Hover or focus any day cell to inspect activity.</span>
          )}
        </div>

        <div className="flex items-center gap-1 text-[10px] text-text-muted">
          <span>Less</span>
          {([0, 1, 2, 3, 4] as const).map((lvl) => (
            <span
              key={lvl}
              className={cn('inline-block h-[10px] w-[10px] rounded-[2px]', LEVEL_CLASSES[lvl])}
              aria-hidden="true"
            />
          ))}
          <span>More</span>
        </div>
      </div>
    </div>
  );
}
