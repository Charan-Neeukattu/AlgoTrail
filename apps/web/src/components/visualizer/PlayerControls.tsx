import { useId } from 'react';
import {
  ChevronsRight,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';

export function PlayerControls({
  isPlaying,
  stepIndex,
  totalSteps,
  speed,
  isFullscreen,
  onTogglePlay,
  onPrev,
  onNext,
  onReset,
  onJumpEnd,
  onScrub,
  onSpeedChange,
  onToggleFullscreen,
  compact = false,
}: {
  isPlaying: boolean;
  stepIndex: number;
  totalSteps: number;
  speed: number;
  isFullscreen?: boolean;
  onTogglePlay: () => void;
  onPrev: () => void;
  onNext: () => void;
  onReset: () => void;
  onJumpEnd?: () => void;
  onScrub: (idx: number) => void;
  onSpeedChange: (speed: number) => void;
  onToggleFullscreen?: () => void;
  compact?: boolean;
}) {
  const speedSelectId = useId();
  const timelineId = useId();
  return (
    <div className="flex flex-col gap-2.5 rounded-xl border border-border-subtle bg-bg-secondary p-3">
      <div className="flex items-center gap-3">
        <input
          id={timelineId}
          name="timeline-scrubber"
          type="range"
          min={0}
          max={Math.max(0, totalSteps - 1)}
          value={stepIndex}
          onChange={(e) => onScrub(Number(e.target.value))}
          aria-label="Timeline step scrubber"
          className="h-1.5 flex-1 cursor-pointer accent-accent-blue"
        />
        <span className="min-w-[4.5rem] text-right font-mono text-xs text-text-muted">
          {stepIndex + 1} / {totalSteps}
        </span>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <Button
            variant="secondary"
            size="icon"
            onClick={onReset}
            aria-label="Reset visualization"
            title="Reset"
          >
            <RotateCcw className="h-4 w-4" />
          </Button>
          <Button
            variant="secondary"
            size="icon"
            onClick={onPrev}
            disabled={stepIndex <= 0}
            aria-label="Previous step"
            title="Previous step"
          >
            <SkipBack className="h-4 w-4" />
          </Button>
          <Button
            variant="primary"
            size={compact ? 'sm' : 'md'}
            onClick={onTogglePlay}
            aria-label={isPlaying ? 'Pause visualization' : 'Play visualization'}
          >
            {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            <span>{isPlaying ? 'Pause' : 'Play'}</span>
          </Button>
          <Button
            variant="secondary"
            size="icon"
            onClick={onNext}
            disabled={stepIndex >= totalSteps - 1}
            aria-label="Next step"
            title="Next step"
          >
            <SkipForward className="h-4 w-4" />
          </Button>
          {onJumpEnd && (
            <Button
              variant="secondary"
              size="icon"
              onClick={onJumpEnd}
              disabled={stepIndex >= totalSteps - 1}
              aria-label="Jump to end"
              title="Jump to end"
            >
              <ChevronsRight className="h-4 w-4" />
            </Button>
          )}
        </div>

        <div className="flex items-center gap-2">
          <label className="sr-only" htmlFor={speedSelectId}>
            Playback speed
          </label>
          <select
            id={speedSelectId}
            value={speed}
            onChange={(e) => onSpeedChange(Number(e.target.value))}
            className="h-8 rounded-md border border-border-strong bg-bg-tertiary px-2 font-mono text-xs text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-blue"
          >
            <option value={0.5}>0.5x</option>
            <option value={1}>1x</option>
            <option value={1.5}>1.5x</option>
            <option value={2}>2x</option>
          </select>

          {onToggleFullscreen && (
            <Button
              variant="ghost"
              size="icon"
              onClick={onToggleFullscreen}
              aria-label={isFullscreen ? 'Exit fullscreen' : 'Fullscreen visualization'}
              title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
            >
              {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
