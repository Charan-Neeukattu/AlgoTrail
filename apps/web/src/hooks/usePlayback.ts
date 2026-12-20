import { useCallback, useEffect, useState } from 'react';
import type { VisualizationTrace } from '@algovision/engine';

export function usePlayback(trace: VisualizationTrace) {
  const [stepIndex, setStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);

  const totalSteps = trace.frames.length;
  const currentFrame = trace.frames[Math.min(stepIndex, totalSteps - 1)] ?? trace.frames[0]!;

  useEffect(() => {
    setStepIndex(0);
    setIsPlaying(false);
  }, [trace]);

  useEffect(() => {
    if (!isPlaying) return;
    if (stepIndex >= totalSteps - 1) {
      setIsPlaying(false);
      return;
    }

    const delayMs = Math.round(700 / speed);
    const timer = window.setTimeout(() => {
      setStepIndex((prev) => Math.min(prev + 1, totalSteps - 1));
    }, delayMs);

    return () => window.clearTimeout(timer);
  }, [isPlaying, stepIndex, totalSteps, speed]);

  const togglePlay = useCallback(() => {
    setIsPlaying((playing) => {
      if (!playing && stepIndex >= totalSteps - 1) {
        setStepIndex(0);
      }
      return !playing;
    });
  }, [stepIndex, totalSteps]);

  const next = useCallback(() => {
    setIsPlaying(false);
    setStepIndex((prev) => Math.min(prev + 1, totalSteps - 1));
  }, [totalSteps]);

  const prev = useCallback(() => {
    setIsPlaying(false);
    setStepIndex((prev) => Math.max(prev - 1, 0));
  }, []);

  const reset = useCallback(() => {
    setIsPlaying(false);
    setStepIndex(0);
  }, []);

  const scrub = useCallback(
    (idx: number) => {
      setIsPlaying(false);
      setStepIndex(Math.max(0, Math.min(idx, totalSteps - 1)));
    },
    [totalSteps]
  );

  return {
    stepIndex,
    totalSteps,
    currentFrame,
    isPlaying,
    speed,
    setSpeed,
    togglePlay,
    next,
    prev,
    reset,
    scrub,
  };
}
