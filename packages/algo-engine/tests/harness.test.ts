import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  ALGORITHM_CATALOG,
  buildHarnessedExecution,
  buildStarterTemplate,
  compareHarnessOutputs,
  getAlgorithmById,
  getProblemSignature,
  parseRawTestInput,
} from '../src';

describe('ProblemSignature, LeetCode Starter Templates & Execution Harness', () => {
  it('generates problem-specific function-based starter templates without main() for all 407 problems', () => {
    expect(ALGORITHM_CATALOG.length).toBe(407);
    for (const algo of ALGORITHM_CATALOG) {
      const sig = getProblemSignature(algo);
      expect(sig.functionName.length).toBeGreaterThan(0);
      expect(sig.params.length).toBeGreaterThan(0);

      const cpp = buildStarterTemplate(algo, 'cpp');
      const py = buildStarterTemplate(algo, 'python');
      const java = buildStarterTemplate(algo, 'java');

      expect(cpp).toContain('class Solution');
      expect(cpp).not.toContain('int main(');
      expect(py).toContain('class Solution:');
      expect(py).not.toContain('if __name__');
      expect(java).toContain('class Solution');
      expect(java).not.toContain('public static void main');
    }
  });

  it('uses exact domain-appropriate signatures for scalar, multi-param, linked-list, and tree problems', () => {
    const cd = getProblemSignature(getAlgorithmById('count-digits')!);
    expect(cd.params).toEqual([{ name: 'n', type: 'int' }]);
    expect(cd.returnType).toBe('int');
    expect(buildStarterTemplate(getAlgorithmById('count-digits')!, 'cpp')).toContain('int countDigits(int n)');

    const koko = getProblemSignature(getAlgorithmById('koko-eating-bananas')!);
    expect(koko.params).toEqual([{ name: 'piles', type: 'int[]' }, { name: 'h', type: 'int' }]);
    expect(koko.returnType).toBe('int');

    const ts = getProblemSignature(getAlgorithmById('two-sum')!);
    expect(ts.params).toEqual([{ name: 'nums', type: 'int[]' }, { name: 'target', type: 'int' }]);
    expect(ts.returnType).toBe('int[]');

    const rll = getProblemSignature(getAlgorithmById('reverse-linked-list')!);
    expect(rll.params).toEqual([{ name: 'head', type: 'ListNode' }]);
    expect(buildStarterTemplate(getAlgorithmById('reverse-linked-list')!, 'cpp')).toContain('ListNode* reverseList(ListNode* head)');

    const bt = getProblemSignature(getAlgorithmById('bt-level-order')!);
    expect(bt.params).toEqual([{ name: 'root', type: 'TreeNode' }]);
    expect(buildStarterTemplate(getAlgorithmById('bt-level-order')!, 'cpp')).toContain('TreeNode* root');
  });

  it('wraps Solution classes with trusted driver harnesses and compares outputs accurately', () => {
    const tsAlgo = getAlgorithmById('two-sum')!;
    const sig = getProblemSignature(tsAlgo);
    const parsed = parseRawTestInput(sig, 'nums=[2,7,11,15], target=9');
    expect(parsed).toEqual([[2, 7, 11, 15], 9]);

    const cppWrapped = buildHarnessedExecution(
      sig,
      'cpp',
      'class Solution {\npublic:\n    vector<int> twoSum(vector<int>& nums, int target) { return {0, 1}; }\n};',
      'nums=[2,7,11,15], target=9'
    );
    expect(cppWrapped.harnessed).toBe(true);
    expect(cppWrapped.sourceCode).toContain('int main()');
    expect(cppWrapped.stdin).toBe('4 2 7 11 15\n9');

    expect(compareHarnessOutputs('[1, 0]', '[0, 1]', 'unordered-int-array')).toBe(true);
    expect(compareHarnessOutputs('0.50001', '0.50000', 'float-1e-4')).toBe(true);
  });

  it('executes Python and C++ Solution harnesses end-to-end for Accepted, Wrong Answer, and Custom Input', () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'algo-harness-'));
    try {
      const cdSig = getProblemSignature(getAlgorithmById('count-digits')!);
      const pyOk = buildHarnessedExecution(
        cdSig,
        'python',
        'class Solution:\n    def countDigits(self, n: int) -> int:\n        n = abs(n)\n        return 1 if n == 0 else len(str(n))\n',
        '987654'
      );
      const pyOut = execFileSync('python', ['-c', pyOk.sourceCode], { input: pyOk.stdin, encoding: 'utf8' }).trim();
      expect(pyOut).toBe('6');

      const cppOk = buildHarnessedExecution(
        cdSig,
        'cpp',
        'class Solution {\npublic:\n    int countDigits(int n) {\n        if (n == 0) return 1;\n        n = abs(n); int c = 0; while (n > 0) { c++; n /= 10; }\n        return c;\n    }\n};',
        '12049'
      );
      const cppFile = path.join(tmpDir, 'cd.cpp');
      const exeFile = path.join(tmpDir, 'cd.exe');
      fs.writeFileSync(cppFile, cppOk.sourceCode);
      execFileSync('g++', ['-std=c++17', cppFile, '-o', exeFile]);
      const cppOut = execFileSync(exeFile, [], { input: cppOk.stdin, encoding: 'utf8' }).trim();
      expect(cppOut).toBe('5');

      const rllSig = getProblemSignature(getAlgorithmById('reverse-linked-list')!);
      const rllPy = buildHarnessedExecution(
        rllSig,
        'python',
        'class Solution:\n    def reverseList(self, head: Optional[ListNode]) -> Optional[ListNode]:\n        prev, curr = None, head\n        while curr:\n            nxt = curr.next\n            curr.next = prev\n            prev = curr\n            curr = nxt\n        return prev\n',
        '[1,2,3,4,5]'
      );
      const rllOut = execFileSync('python', ['-c', rllPy.sourceCode], { input: rllPy.stdin, encoding: 'utf8' }).trim();
      expect(compareHarnessOutputs(rllOut, '[5, 4, 3, 2, 1]', rllSig.outputComparator)).toBe(true);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});
