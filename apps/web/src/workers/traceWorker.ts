import { getAlgorithmById, normalizeTrace, type VisualizationTrace } from '@algovision/engine';

export interface TraceWorkerRequest {
  requestId: number;
  algorithmId: string;
  approachId: string;
  input: Record<string, unknown>;
}

export interface TraceWorkerResponse {
  requestId: number;
  trace?: VisualizationTrace;
  error?: string;
}

self.onmessage = (event: MessageEvent<TraceWorkerRequest>) => {
  const { requestId, algorithmId, approachId, input } = event.data;
  try {
    const algo = getAlgorithmById(algorithmId);
    if (!algo) {
      self.postMessage({ requestId, error: `Unknown algorithm: ${algorithmId}` } satisfies TraceWorkerResponse);
      return;
    }
    const approach = algo.approaches.find((a) => a.id === approachId) ?? algo.approaches[0]!;
    const rawTrace = approach.generateTrace(input);
    const trace = normalizeTrace(rawTrace, algo.prerequisites);
    self.postMessage({ requestId, trace } satisfies TraceWorkerResponse);
  } catch (err) {
    self.postMessage({
      requestId,
      error: err instanceof Error ? err.message : 'Trace generation failed',
    } satisfies TraceWorkerResponse);
  }
};
