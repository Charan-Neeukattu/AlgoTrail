import { describe, expect, it } from 'vitest';
import { formatCodeForLanguage, isFormattingSupported } from '../src/utils/codeFormatter';

describe('codeFormatter', () => {
  it('formats unformatted C++ Solution code cleanly while preserving logic', () => {
    const ugly = 'class Solution{public:int countDigits(int n){if(n==0)return 1;int c=0;while(n>0){c++;n/=10;}return c;}};';
    const res = formatCodeForLanguage('cpp', ugly);
    expect(res.ok).toBe(true);
    expect(res.formatted).toContain('class Solution {\npublic:\n    int countDigits(int n) {\n');
    expect(res.formatted).toContain('n/=10;');
  });

  it('formats Python code and preserves 4-space indentation and logic', () => {
    const ugly = 'class Solution:\n  def countDigits(self,n: int) -> int:\n    return len(str(abs(n)))   \n';
    const res = formatCodeForLanguage('python', ugly);
    expect(res.ok).toBe(true);
    expect(res.formatted).toContain('    def countDigits(self, n: int) -> int:');
    expect(res.formatted).toContain('        return len(str(abs(n)))');
  });

  it('handles invalid unbalanced braces and unclosed strings gracefully', () => {
    const badCpp = 'class Solution { public: int f(int n) { return 0; ';
    const resCpp = formatCodeForLanguage('cpp', badCpp);
    expect(resCpp.ok).toBe(false);
    expect(resCpp.error).toMatch(/Unclosed/i);

    const badPy = 'def f(x):\n    return "unclosed';
    const resPy = formatCodeForLanguage('python', badPy);
    expect(resPy.ok).toBe(false);
    expect(resPy.error).toMatch(/Unclosed/i);
  });

  it('reports unsupported languages cleanly', () => {
    expect(isFormattingSupported('rust')).toBe(false);
    const res = formatCodeForLanguage('rust', 'fn main() {}');
    expect(res.ok).toBe(false);
    expect(res.error).toContain('not supported');
  });
});
