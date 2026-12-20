import { useEffect, useState } from 'react';
import type { AlgorithmDefinition } from '@algovision/engine';

export type LearningLayer = 'understand' | 'intuition' | 'approaches' | 'dry-run' | 'practice' | 'revision';

export interface ProblemSceneProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  algorithm: AlgorithmDefinition<any>;
  parsedInput: Record<string, unknown>;
  onGoToLayer: (layer: LearningLayer) => void;
}

export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  return reduced;
}

export function useScenePlayback(totalSteps: number, intervalMs = 850) {
  const [step, setStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    setStep((s) => Math.min(s, Math.max(0, totalSteps - 1)));
  }, [totalSteps]);

  useEffect(() => {
    if (!isPlaying) return;
    if (step >= totalSteps - 1) {
      setIsPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setStep((s) => Math.min(totalSteps - 1, s + 1));
    }, reducedMotion ? 350 : intervalMs);
    return () => window.clearTimeout(timer);
  }, [isPlaying, step, totalSteps, intervalMs, reducedMotion]);

  return {
    step,
    setStep,
    isPlaying,
    reducedMotion,
    togglePlay: () => {
      if (step >= totalSteps - 1) setStep(0);
      setIsPlaying((p) => !p);
    },
    pause: () => setIsPlaying(false),
    next: () => {
      setIsPlaying(false);
      setStep((s) => Math.min(totalSteps - 1, s + 1));
    },
    prev: () => {
      setIsPlaying(false);
      setStep((s) => Math.max(0, s - 1));
    },
    reset: () => {
      setIsPlaying(false);
      setStep(0);
    },
  };
}
