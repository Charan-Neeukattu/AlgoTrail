import type { ExecutionEventType, StepFrame, TraceMetrics, VisualizationTrace } from './types';

export const MAX_TRACE_FRAMES = 500;

export function inferEventType(frame: StepFrame, isFirst: boolean, isLast: boolean): ExecutionEventType {
  if (frame.eventType) return frame.eventType;
  if (isFirst) return 'init';
  if (isLast) return 'complete';
  if (frame.swaps && frame.swaps.length > 0) return 'swap';
  if (frame.highlights.comparing && frame.highlights.comparing.length > 0) return 'compare';
  if (frame.highlights.updated && frame.highlights.updated.length > 0) return 'update';
  if (frame.explanation.toLowerCase().includes('backtrack')) return 'backtrack';
  return 'pointer-move';
}

export function computeTraceMetrics(
  trace: VisualizationTrace,
  auxiliaryStructures: string[] = [],
  wasTruncated = false
): TraceMetrics {
  let comparisons = 0;
  let operations = 0;
  let swaps = 0;

  for (let i = 0; i < trace.frames.length; i++) {
    const f = trace.frames[i]!;
    const evt = inferEventType(f, i === 0, i === trace.frames.length - 1);
    if (evt === 'compare' || (f.highlights.comparing && f.highlights.comparing.length > 0)) {
      comparisons++;
    }
    if (evt === 'swap' || f.explanation.toLowerCase().includes('swap')) {
      swaps++;
    }
    if (evt !== 'init' && evt !== 'complete') {
      operations++;
    }
  }

  return {
    totalSteps: trace.frames.length,
    comparisons,
    operations,
    swaps,
    auxiliaryStructures,
    truncated: wasTruncated,
  };
}

export function normalizeTrace(
  trace: VisualizationTrace,
  auxiliaryStructures: string[] = []
): VisualizationTrace {
  const wasTruncated = trace.frames.length > MAX_TRACE_FRAMES;
  const capped = wasTruncated ? trace.frames.slice(0, MAX_TRACE_FRAMES) : trace.frames;

  const normalizedFrames = capped.map((f, idx) => ({
    ...f,
    stepIndex: idx,
    eventType: inferEventType(f, idx === 0, idx === capped.length - 1),
    previousVariables: idx > 0 ? { ...capped[idx - 1]!.variables } : undefined,
  }));

  const normalized: VisualizationTrace = {
    ...trace,
    frames: normalizedFrames,
  };
  normalized.metrics = computeTraceMetrics(normalized, auxiliaryStructures, wasTruncated);
  return normalized;
}
