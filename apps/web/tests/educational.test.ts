import { describe, expect, it } from 'vitest';
import { fibonacciAlgorithm, binarySearchAlgorithm } from '@algovision/engine';
import {
  decodeShareSession,
  describeVisualState,
  encodeShareSession,
  generateStepChallenge,
} from '../src/lib/educationalUtils';

describe('Educational Utilities (Predict Step, Share URL, A11y Text)', () => {
  it('generates deterministic next-step challenges for DP and Array algorithms', () => {
    const fibTrace = fibonacciAlgorithm.approaches[0]!.generateTrace({ n: 5 });
    const challenge = generateStepChallenge(fibTrace.frames[2]!, fibTrace.frames[3]!);
    expect(challenge).not.toBeNull();
    expect(challenge!.options).toContain(challenge!.correctAnswer);

    const bsTrace = binarySearchAlgorithm.approaches[0]!.generateTrace({
      nums: [2, 5, 8, 12, 16],
      target: 12,
    });
    const bsChallenge = generateStepChallenge(bsTrace.frames[0]!, bsTrace.frames[1]!);
    expect(bsChallenge).not.toBeNull();
    expect(bsChallenge!.options).toContain(bsChallenge!.correctAnswer);

    expect(generateStepChallenge(fibTrace.frames[fibTrace.frames.length - 1]!, undefined)).toBeNull();
  });

  it('encodes and decodes shareable learning sessions without private data', () => {
    const qs = encodeShareSession({
      approachId: 'tabulation-2d',
      stepIndex: 4,
      rawInputs: { weights: '1, 3, 4', values: '15, 20, 30', capacity: '4' },
    });
    expect(qs).not.toContain('token');
    expect(qs).not.toContain('email');

    const decoded = decodeShareSession(`?${qs}`);
    expect(decoded.approachId).toBe('tabulation-2d');
    expect(decoded.stepIndex).toBe(4);
    expect(decoded.rawInputs?.capacity).toBe('4');
  });

  it('generates accessible text descriptions for visual states', () => {
    const fibTrace = fibonacciAlgorithm.approaches[0]!.generateTrace({ n: 4 });
    const desc = describeVisualState(fibTrace.frames[1]!);
    expect(desc).toContain('Step 2');
    expect(desc).toContain('dp[0]=0');
  });
});
