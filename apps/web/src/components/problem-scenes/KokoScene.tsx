import { useMemo, useState } from 'react';
import { SceneShell } from './SceneShell';
import { useScenePlayback, type ProblemSceneProps } from './types';

interface KokoHourFrame {
  hour: number;
  pileIdx: number;
  remainingPerPile: number[];
  ateThisHour: number;
  msg: string;
}

export function KokoScene({ parsedInput, onGoToLayer }: ProblemSceneProps) {
  const piles = useMemo(
    () =>
      Array.isArray(parsedInput.piles) && parsedInput.piles.length > 0
        ? (parsedInput.piles as number[])
        : [3, 6, 7, 11],
    [parsedInput.piles]
  );
  const h = typeof parsedInput.h === 'number' && parsedInput.h > 0 ? parsedInput.h : 8;
  const maxPile = Math.max(...piles, 1);

  // Compute optimal minimum speed for educational comparison
  const optimalSpeed = useMemo(() => {
    let lo = 1;
    let hi = maxPile;
    while (lo < hi) {
      const mid = Math.floor((lo + hi) / 2);
      const hrs = piles.reduce((acc, p) => acc + Math.ceil(p / mid), 0);
      if (hrs <= h) hi = mid;
      else lo = mid + 1;
    }
    return lo;
  }, [piles, h, maxPile]);

  const [speedK, setSpeedK] = useState<number>(() => Math.min(4, maxPile));

  const timeline = useMemo(() => {
    const frames: KokoHourFrame[] = [
      {
        hour: 0,
        pileIdx: 0,
        remainingPerPile: [...piles],
        ateThisHour: 0,
        msg: `Guards leave for h = ${h} hours. Koko chooses eating speed k = ${speedK} bananas/hour. Total hours needed = ${piles
          .map((p) => `ceil(${p}/${speedK})=${Math.ceil(p / speedK)}`)
          .join(' + ')} = ${piles.reduce((a, p) => a + Math.ceil(p / speedK), 0)} hours.`,
      },
    ];
    const rem = [...piles];
    let hr = 0;
    for (let i = 0; i < rem.length; i++) {
      while (rem[i]! > 0 && hr < 30) {
        hr++;
        const eat = Math.min(speedK, rem[i]!);
        rem[i] = rem[i]! - eat;
        frames.push({
          hour: hr,
          pileIdx: i,
          remainingPerPile: [...rem],
          ateThisHour: eat,
          msg: `Hour ${hr}: Koko eats ${eat} banana(s) from Pile #${i + 1} (${rem[i]} left in this pile).`,
        });
      }
    }
    return frames;
  }, [piles, speedK, h]);

  const playback = useScenePlayback(timeline.length, 750);
  const frame = timeline[playback.step] ?? timeline[0]!;
  const totalHours = piles.reduce((acc, p) => acc + Math.ceil(p / speedK), 0);
  const succeeds = totalHours <= h;

  return (
    <SceneShell
      title="Koko Eating Bananas — Real-World Story"
      subtitle={`Eat all ${piles.length} piles before the guards return in h = ${h} hours.`}
      step={playback.step}
      totalSteps={timeline.length}
      isPlaying={playback.isPlaying}
      onTogglePlay={playback.togglePlay}
      onPrev={playback.prev}
      onNext={playback.next}
      onReset={playback.reset}
      onGoToLayer={onGoToLayer}
      explanation={
        playback.step === timeline.length - 1
          ? `Finished in ${totalHours} hours (${succeeds ? `<= ${h}: SUCCEEDS!` : `> ${h}: FAILS — too slow!`}). Minimum valid speed is k = ${optimalSpeed}${
              speedK < optimalSpeed
                ? ` (k=${speedK} is too slow).`
                : speedK > optimalSpeed
                  ? ` (k=${speedK} works, but k=${optimalSpeed} is slower & still finishes in time!).`
                  : ` — exact optimal speed!`
            }`
          : frame.msg
      }
      controls={
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="min-w-[200px] flex-1">
            <div className="mb-1 flex items-center justify-between text-xs">
              <label htmlFor="koko-speed-slider" className="font-semibold text-text-primary">
                Eating Speed <span className="font-mono text-accent-cyan">k = {speedK}</span> bananas/hr
              </label>
              <span className="font-mono text-[11px] text-text-muted">Range: 1 .. {maxPile}</span>
            </div>
            <input
              id="koko-speed-slider"
              type="range"
              min={1}
              max={maxPile}
              value={speedK}
              onChange={(e) => {
                setSpeedK(Number(e.target.value));
                playback.reset();
              }}
              className="w-full accent-cyan-400"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <div className="rounded-md border border-border-subtle bg-bg-primary px-2.5 py-1 font-mono">
              Total: <strong className={succeeds ? 'text-accent-emerald' : 'text-accent-rose'}>{totalHours}h</strong> / {h}h
            </div>
            <div
              className={`rounded-md px-2.5 py-1 font-semibold ${
                succeeds
                  ? 'border border-accent-emerald/35 bg-accent-emerald/15 text-accent-emerald'
                  : 'border border-accent-rose/35 bg-accent-rose/15 text-accent-rose'
              }`}
            >
              {succeeds ? (speedK === optimalSpeed ? 'Optimal Speed!' : 'Valid (Can be slower)') : 'Too Slow (Fails)'}
            </div>
          </div>
        </div>
      }
    >
      <div className="grid gap-4 sm:grid-cols-[1fr_auto] sm:items-center">
        {/* Monkey + Banana Piles SVG Scene */}
        <svg viewBox="0 0 460 190" className="w-full max-h-[210px]" role="img" aria-label="Koko eating banana piles">
          {/* Ground */}
          <rect x="0" y="155" width="460" height="35" rx="6" fill="#1e293b" opacity="0.85" />

          {/* Banana Piles */}
          {piles.map((orig, idx) => {
            const rem = frame.remainingPerPile[idx] ?? orig;
            const x = 135 + idx * 80;
            const ratio = rem / maxPile;
            const barH = Math.max(4, Math.round(ratio * 85));
            const isActive = frame.hour > 0 && frame.pileIdx === idx;
            const pileHrs = Math.ceil(orig / speedK);
            return (
              <g key={idx}>
                {isActive && (
                  <rect
                    x={x - 28}
                    y={52}
                    width={56}
                    height={102}
                    rx={8}
                    fill="none"
                    stroke="#22d3ee"
                    strokeWidth="2"
                    strokeDasharray="4 3"
                  />
                )}
                {/* Banana bunch bar */}
                <rect
                  x={x - 18}
                  y={148 - barH}
                  width={36}
                  height={barH}
                  rx={6}
                  fill={rem === 0 ? '#10b981' : isActive ? '#facc15' : '#eab308'}
                  opacity={rem === 0 ? 0.35 : 0.92}
                />
                {/* Banana icon crescent */}
                {rem > 0 && (
                  <path
                    d={`M ${x - 7} ${148 - barH - 8} Q ${x} ${148 - barH - 17} ${x + 9} ${148 - barH - 6}`}
                    fill="none"
                    stroke="#fde047"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />
                )}
                <text x={x} y={168} textAnchor="middle" fill="#f8fafc" className="font-mono text-[11px] font-bold">
                  P{idx + 1}: {rem}/{orig}
                </text>
                <text x={x} y={182} textAnchor="middle" fill="#94a3b8" className="font-mono text-[9px]">
                  ceil={pileHrs}h
                </text>
              </g>
            );
          })}

          {/* Friendly Cartoon Monkey Character */}
          <g transform={`translate(${frame.hour > 0 ? 55 + frame.pileIdx * 12 : 55}, 92)`}>
            {/* Ears */}
            <circle cx="-18" cy="-10" r="8" fill="#92400e" />
            <circle cx="18" cy="-10" r="8" fill="#92400e" />
            <circle cx="-18" cy="-10" r="4.5" fill="#fcd34d" />
            <circle cx="18" cy="-10" r="4.5" fill="#fcd34d" />
            {/* Body */}
            <ellipse cx="0" cy="24" rx="18" ry="22" fill="#78350f" />
            <ellipse cx="0" cy="25" rx="11" ry="15" fill="#fde68a" />
            {/* Head */}
            <circle cx="0" cy="-8" r="18" fill="#92400e" />
            <ellipse cx="0" cy="-3" rx="13" ry="10" fill="#fde68a" />
            {/* Eyes */}
            <circle cx="-6" cy="-11" r="2.5" fill="#0f172a" />
            <circle cx="6" cy="-11" r="2.5" fill="#0f172a" />
            {/* Smile */}
            <path d="M -5 -2 Q 0 3 5 -2" fill="none" stroke="#78350f" strokeWidth="2" strokeLinecap="round" />
            {/* Label */}
            <text x="0" y="60" textAnchor="middle" className="fill-accent-cyan font-mono text-[10px] font-bold">
              Koko (k={speedK})
            </text>
          </g>
        </svg>

        {/* Clock & Hour Readout */}
        <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-border-subtle bg-bg-secondary/80 px-4 py-3">
          <svg viewBox="0 0 80 80" className="h-16 w-16" aria-label="Elapsed hours clock">
            <circle cx="40" cy="40" r="34" fill="none" stroke="#334155" strokeWidth="4" />
            <circle
              cx="40"
              cy="40"
              r="34"
              fill="none"
              stroke={frame.hour > h ? '#f43f5e' : '#22d3ee'}
              strokeWidth="4"
              strokeDasharray={`${Math.min(1, frame.hour / Math.max(h, 1)) * 213.6} 213.6`}
              transform="rotate(-90 40 40)"
            />
            <text x="40" y="45" textAnchor="middle" className="fill-text-primary font-mono text-sm font-bold">
              {frame.hour}h
            </text>
          </svg>
          <div className="text-center font-mono text-[11px] text-text-secondary">
            Elapsed / Limit: <strong>{frame.hour}</strong> / {h}h
          </div>
        </div>
      </div>
    </SceneShell>
  );
}
