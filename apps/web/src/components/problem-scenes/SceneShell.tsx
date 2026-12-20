import React from 'react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Lightbulb,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import type { LearningLayer } from './types';

interface SceneShellProps {
  title: string;
  subtitle: string;
  badgeText?: string;
  step?: number;
  totalSteps?: number;
  isPlaying?: boolean;
  onTogglePlay?: () => void;
  onPrev?: () => void;
  onNext?: () => void;
  onReset?: () => void;
  explanation: string;
  controls?: React.ReactNode;
  children: React.ReactNode;
  onGoToLayer: (layer: LearningLayer) => void;
  nextLayerLabel?: string;
}

export function SceneShell({
  title,
  subtitle,
  badgeText = 'Layer 1 · Real-World Problem Scene',
  step,
  totalSteps,
  isPlaying,
  onTogglePlay,
  onPrev,
  onNext,
  onReset,
  explanation,
  controls,
  children,
  onGoToLayer,
  nextLayerLabel = 'Next: Build Intuition',
}: SceneShellProps) {
  const hasPlayback =
    typeof step === 'number' &&
    typeof totalSteps === 'number' &&
    totalSteps > 1 &&
    onTogglePlay &&
    onPrev &&
    onNext &&
    onReset;

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-border-subtle bg-bg-primary/40 p-4">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <Badge variant="cyan" className="mb-1.5 gap-1">
            <Sparkles className="h-3 w-3" />
            {badgeText}
          </Badge>
          <h3 className="text-base font-bold text-text-primary">{title}</h3>
          <p className="text-xs text-text-secondary">{subtitle}</p>
        </div>

        {hasPlayback && (
          <div className="flex items-center gap-1 rounded-lg border border-border-subtle bg-bg-secondary p-1">
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={onPrev}
              disabled={step === 0}
              aria-label="Previous scene step"
              className="h-7 px-2"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </Button>
            <Button
              type="button"
              size="sm"
              variant="primary"
              onClick={onTogglePlay}
              aria-label={isPlaying ? 'Pause scene animation' : 'Play scene animation'}
              className="h-7 px-2.5 text-xs"
            >
              {isPlaying ? <Pause className="mr-1 h-3.5 w-3.5" /> : <Play className="mr-1 h-3.5 w-3.5" />}
              {isPlaying ? 'Pause' : 'Play'}
            </Button>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={onNext}
              disabled={step >= totalSteps - 1}
              aria-label="Next scene step"
              className="h-7 px-2"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </Button>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={onReset}
              aria-label="Reset scene"
              className="h-7 px-2"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </Button>
            <span className="px-1.5 font-mono text-[11px] text-text-muted">
              {step + 1}/{totalSteps}
            </span>
          </div>
        )}
      </div>

      {/* Interactive Controls (Sliders, Speeds, Candidates) */}
      {controls && (
        <div className="rounded-lg border border-border-subtle bg-bg-secondary/70 p-3">
          {controls}
        </div>
      )}

      {/* Original SVG / Interactive Scene Stage */}
      <div className="overflow-hidden rounded-xl border border-border-subtle bg-gradient-to-b from-bg-secondary/90 to-bg-primary/90 p-3 sm:p-4">
        {children}
      </div>

      {/* Beginner-Friendly Narrative Explanation */}
      <div className="flex items-start gap-2.5 rounded-lg border border-accent-blue/25 bg-accent-blue/5 p-3 text-xs leading-relaxed text-text-primary">
        <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-accent-cyan" />
        <div>{explanation}</div>
      </div>

      {/* Layer Transition Footer */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border-subtle pt-2.5">
        <Button
          type="button"
          size="sm"
          variant="secondary"
          onClick={() => onGoToLayer('dry-run')}
          className="text-xs"
        >
          Jump to Visual Dry Run
        </Button>
        <Button
          type="button"
          size="sm"
          variant="primary"
          onClick={() => onGoToLayer('intuition')}
          className="text-xs"
        >
          {nextLayerLabel}
          <ArrowRight className="ml-1 h-3.5 w-3.5" />
        </Button>
      </div>
    </div>
  );
}
