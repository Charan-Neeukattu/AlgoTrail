import type { StepFrame } from '@algovision/engine';

export interface StepChallenge {
  question: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
}

export function generateStepChallenge(
  current: StepFrame,
  next: StepFrame | undefined
): StepChallenge | null {
  if (!next) return null;

  // 1. Graph next visited node prediction
  if (next.visualState.kind === 'graph' && next.highlights.active?.[0]) {
    const targetNode = next.highlights.active[0];
    const allLabels = next.visualState.nodes.map((n) => n.id);
    const distractors = allLabels.filter((id) => id !== targetNode).slice(0, 3);
    const options = Array.from(new Set([targetNode, ...distractors])).sort();
    return {
      question: 'Which graph vertex becomes active / visited in the next step?',
      options,
      correctAnswer: targetNode,
      explanation: next.explanation,
    };
  }

  // 2. DP Grid 1D / 2D updated cell value prediction
  if (
    (next.visualState.kind === 'grid1d' || next.visualState.kind === 'grid2d') &&
    next.highlights.updated?.[0]
  ) {
    const updatedId = next.highlights.updated[0];
    let val: string | number | undefined;
    let cellLabel = updatedId;
    if (next.visualState.kind === 'grid1d') {
      const found = next.visualState.cells.find((c) => c.id === updatedId);
      val = found?.value;
      if (found?.label) cellLabel = found.label;
    } else {
      for (let rIdx = 0; rIdx < next.visualState.rows.length; rIdx++) {
        const row = next.visualState.rows[rIdx]!;
        const cIdx = row.findIndex((c) => c.id === updatedId);
        if (cIdx !== -1) {
          val = row[cIdx]!.value;
          cellLabel = `dp[${rIdx}][${cIdx}]`;
          break;
        }
      }
    }
    if (typeof val === 'number') {
      const candidates = new Set<number>([val, val + 1, Math.max(0, val - 1), val + 2]);
      const options = Array.from(candidates)
        .slice(0, 4)
        .sort((a, b) => a - b)
        .map(String);
      return {
        question: `What value will ${cellLabel} hold after the next step?`,
        options,
        correctAnswer: String(val),
        explanation: next.explanation,
      };
    }
  }

  // 3. Array pointer movement prediction
  if (next.visualState.kind === 'array' && next.visualState.pointers.length > 0) {
    const ptr = next.visualState.pointers[0]!;
    const maxIdx = Math.max(0, next.visualState.items.length - 1);
    const idxs = new Set<number>([
      ptr.index,
      Math.min(maxIdx, ptr.index + 1),
      Math.max(0, ptr.index - 1),
      Math.floor(maxIdx / 2),
    ]);
    const options = Array.from(idxs)
      .sort((a, b) => a - b)
      .map((i) => `index ${i}`);
    return {
      question: `Where will pointer "${ptr.name}" be positioned in the next step?`,
      options,
      correctAnswer: `index ${ptr.index}`,
      explanation: next.explanation,
    };
  }

  // 4. Fallback: next execution event type
  const evt = next.eventType ?? 'pointer-move';
  const allEvents = ['compare', 'swap', 'update', 'pointer-move', 'complete'];
  const options = Array.from(new Set([evt, ...allEvents.slice(0, 3)])).sort();
  return {
    question: `After Step #${current.stepIndex + 1}, what execution event occurs next?`,
    options,
    correctAnswer: evt,
    explanation: next.explanation,
  };
}

export interface ShareSessionPayload {
  approachId?: string;
  stepIndex?: number;
  rawInputs?: Record<string, string>;
}

export function encodeShareSession(payload: ShareSessionPayload): string {
  const params = new URLSearchParams();
  if (payload.approachId) params.set('approach', payload.approachId);
  if (typeof payload.stepIndex === 'number' && payload.stepIndex > 0) {
    params.set('step', String(payload.stepIndex));
  }
  if (payload.rawInputs && Object.keys(payload.rawInputs).length > 0) {
    // Strictly public algorithm input values only; never user/API data
    params.set('in', JSON.stringify(payload.rawInputs));
  }
  return params.toString();
}

export function decodeShareSession(search: string): ShareSessionPayload {
  const params = new URLSearchParams(search);
  const approachId = params.get('approach') ?? undefined;
  const stepRaw = params.get('step');
  const stepIndex = stepRaw !== null && !Number.isNaN(Number(stepRaw)) ? Math.max(0, Number(stepRaw)) : undefined;
  let rawInputs: Record<string, string> | undefined;
  const inStr = params.get('in');
  if (inStr) {
    try {
      const parsed = JSON.parse(inStr) as unknown;
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        rawInputs = {};
        for (const [k, v] of Object.entries(parsed)) {
          if (typeof v === 'string') rawInputs[k] = v;
        }
      }
    } catch {
      rawInputs = undefined;
    }
  }
  return { approachId, stepIndex, rawInputs };
}

export function describeVisualState(frame: StepFrame): string {
  const vs = frame.visualState;
  const base = `Step ${frame.stepIndex + 1}, Line ${frame.lineNumber}: ${frame.explanation}`;
  if (vs.kind === 'grid1d') {
    const vals = vs.cells.map((c) => `${c.label}=${c.value}`).join(', ');
    return `${base} 1D Table: ${vals}.`;
  }
  if (vs.kind === 'grid2d') {
    return `${base} 2D Table with ${vs.rows.length} rows and ${vs.colHeaders.length} columns.`;
  }
  if (vs.kind === 'array') {
    const vals = vs.items.map((i) => i.value).join(', ');
    const ptrs = vs.pointers.map((p) => `${p.name}@${p.index}`).join(', ');
    return `${base} Array: [${vals}].${ptrs ? ` Pointers: ${ptrs}.` : ''}`;
  }
  if (vs.kind === 'linked-list') {
    const vals = vs.nodes.map((n) => n.value).join(' -> ');
    return `${base} Linked List: ${vals}.`;
  }
  if (vs.kind === 'graph') {
    return `${base} Graph frontier: [${vs.queueOrFrontier.join(', ')}].`;
  }
  if (vs.kind === 'tree') {
    return `${base} Binary Tree with ${vs.nodes.length} nodes.`;
  }
  return base;
}

/**
 * Maps a deterministic StepFrame eventType to a semantically matching 1-based
 * line number inside a C++ or Python reference implementation so synchronized
 * dry-run highlighting works across languages without reusing TypeScript lines.
 */
export function mapFrameToReferenceLine(code: string, eventType?: string): number {
  const lines = code.split(/\r?\n/);
  if (lines.length === 0) return 1;

  const isCommentOrBlank = (line: string) => {
    const trimmed = line.trim();
    return (
      trimmed.length === 0 ||
      trimmed.startsWith('//') ||
      trimmed.startsWith('#') ||
      trimmed.startsWith('/*') ||
      trimmed.startsWith('*')
    );
  };

  const findFirstMatching = (patterns: RegExp[]): number => {
    for (const pat of patterns) {
      const idx = lines.findIndex((l) => !isCommentOrBlank(l) && pat.test(l));
      if (idx !== -1) return idx + 1;
    }
    return -1;
  };

  const findLastMatching = (patterns: RegExp[]): number => {
    for (const pat of patterns) {
      for (let i = lines.length - 1; i >= 0; i--) {
        if (!isCommentOrBlank(lines[i]!) && pat.test(lines[i]!)) {
          return i + 1;
        }
      }
    }
    return -1;
  };

  let matched = -1;
  switch (eventType) {
    case 'init':
      matched = findFirstMatching([
        /\b(int|long|vector|dp|ans|res|left|right|low|high|l|r|memo|visited|dist|q|st)\b.*=/,
        /^\s*[a-zA-Z_]\w*\s*=\s*[\[0-9a-zA-Z_-]/,
      ]);
      break;
    case 'compare':
      matched = findFirstMatching([
        /^\s*(if|elif|else if)\b/,
        /^\s*while\b/,
      ]);
      break;
    case 'swap':
      matched = findFirstMatching([
        /\bswap\s*\(/,
        /,\s*[a-zA-Z_]\w*\[.*\]\s*=/,
      ]);
      break;
    case 'pointer-move':
      matched = findFirstMatching([
        /\b(low|high|left|right|mid|l|r|i|j|curr|node|ptr)\b.*(\+\+|--|\+=|-=|=)/,
        /^\s*(for|while)\b/,
      ]);
      break;
    case 'recurse':
    case 'backtrack':
      matched = findFirstMatching([
        /\b(dfs|bfs|solve|helper|backtrack|mergeSort|quickSort|f|fib)\s*\(/,
        /^\s*return\b/,
      ]);
      break;
    case 'complete':
      matched = findLastMatching([/^\s*return\b/, /\bcout\b|\bprint\s*\(/]);
      break;
    default:
      matched = findFirstMatching([
        /\b(dp|ans|res|count|sum|max|min)\b.*=/,
        /^\s*(for|while|if)\b/,
      ]);
      break;
  }

  if (matched !== -1) return matched;

  const firstBodyLine = lines.findIndex((l, idx) => idx > 0 && !isCommentOrBlank(l));
  return firstBodyLine !== -1 ? firstBodyLine + 1 : 1;
}
