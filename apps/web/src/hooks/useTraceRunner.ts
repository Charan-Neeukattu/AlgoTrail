import { useEffect, useMemo, useRef, useState } from 'react';
import {
  getAlgorithmById,
  normalizeTrace,
  type VisualizationTrace,
} from '@algovision/engine';
import type { TraceWorkerResponse } from '@/workers/traceWorker';

export function useTraceRunner(
  algorithmId: string,
  approachId: string,
  input: Record<string, unknown>
) {
  const syncFallback = useMemo(() => {
    const algo = getAlgorithmById(algorithmId);
    const approach = algo?.approaches.find((a) => a.id === approachId) ?? algo?.approaches[0];
    if (!algo || !approach) return null;
    return normalizeTrace(approach.generateTrace(input), algo.prerequisites);
  }, [algorithmId, approachId, input]);

  const [trace, setTrace] = useState<VisualizationTrace | null>(syncFallback);
  const [isComputing, setIsComputing] = useState(false);
  const reqIdRef = useRef(0);
  const workerRef = useRef<Worker | null>(null);

  useEffect(() => {
    if (typeof Worker === 'undefined') {
      setTrace(syncFallback);
      return;
    }

    const worker = new Worker(new URL('../workers/traceWorker.ts', import.meta.url), {
      type: 'module',
    });
    workerRef.current = worker;

    worker.onmessage = (e: MessageEvent<TraceWorkerResponse>) => {
      if (e.data.requestId !== reqIdRef.current) return;
      if (e.data.trace) {
        setTrace(e.data.trace);
      }
      setIsComputing(false);
    };

    worker.onerror = () => {
      setTrace(syncFallback);
      setIsComputing(false);
    };

    return () => {
      worker.terminate();
      workerRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!workerRef.current) {
      setTrace(syncFallback);
      return;
    }
    const id = ++reqIdRef.current;
    setIsComputing(true);
    workerRef.current.postMessage({
      requestId: id,
      algorithmId,
      approachId,
      input,
    });
  }, [algorithmId, approachId, input, syncFallback]);

  return { trace: trace ?? syncFallback!, isComputing };
}
