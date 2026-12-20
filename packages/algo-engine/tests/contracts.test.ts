import { describe, expect, it } from 'vitest';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  ALGORITHM_CATALOG,
  buildHarnessedExecution,
  buildStarterTemplate,
  compareHarnessOutputs,
  detectDraftCompatibility,
  getAlgorithmById,
  getProblemSignature,
  validateProblemContracts,
} from '../src';

function runCpp(sourceCode: string, stdin: string): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'algotrail-cpp-'));
  try {
    const src = path.join(dir, 'main.cpp');
    const exe = path.join(dir, 'main.exe');
    fs.writeFileSync(src, sourceCode);
    execFileSync('g++', ['-std=c++17', '-O2', src, '-o', exe], { stdio: 'pipe' });
    return execFileSync(exe, [], { input: stdin, encoding: 'utf8', stdio: 'pipe' });
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

function runPython(sourceCode: string, stdin: string): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'algotrail-py-'));
  try {
    const src = path.join(dir, 'main.py');
    fs.writeFileSync(src, sourceCode);
    return execFileSync('python', [src], { input: stdin, encoding: 'utf8', stdio: 'pipe' });
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

function runJava(sourceCode: string, stdin: string): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'algotrail-java-'));
  try {
    const src = path.join(dir, 'Main.java');
    fs.writeFileSync(src, sourceCode);
    execFileSync('javac', [src], { stdio: 'pipe' });
    return execFileSync('java', ['-cp', dir, 'Main'], { input: stdin, encoding: 'utf8', stdio: 'pipe' });
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

describe('Centralized 407-Problem Contracts', () => {
  it('validates all 407 problems have explicit, valid contracts', () => {
    const res = validateProblemContracts(ALGORITHM_CATALOG);
    expect(res.totalProblems).toBe(407);
    expect(res.explicitContracts).toBe(407);
    expect(res.missingIds).toEqual([]);
    expect(res.invalidIds).toEqual([]);
  });

  it('fixes sll-length-search title and ListNode* contract', () => {
    const algo = getAlgorithmById('sll-length-search')!;
    expect(algo).toBeDefined();
    expect(algo.title).toBe('Length of a Singly Linked List');
    expect(algo.slug).toBe('sll-length-search');
    const sig = getProblemSignature(algo);
    expect(sig.functionName).toBe('getLength');
    expect(sig.params).toEqual([{ name: 'head', type: 'ListNode' }]);
    expect(sig.returnType).toBe('int');

    const cppStarter = buildStarterTemplate(algo, 'cpp');
    expect(cppStarter).toContain('struct ListNode');
    expect(cppStarter).toContain('int getLength(ListNode* head)');
    expect(cppStarter).not.toContain('vector<int>');
  });

  it('detects untouched legacy drafts vs user-edited drafts safely', () => {
    const algo = getAlgorithmById('sll-length-search')!;
    const oldUntouched = `class Solution {\npublic:\n    int sllLengthSearch(vector<int>& nums) {\n        // Write your solution here\n        return 0;\n    }\n};\n`;
    expect(detectDraftCompatibility(algo, 'cpp', oldUntouched).status).toBe('auto-upgrade');

    const oldUserEdited = `class Solution {\npublic:\n    int sllLengthSearch(vector<int>& nums) {\n        int c = 0; for (int x : nums) if (x > 0) c++; return c;\n    }\n};\n`;
    expect(detectDraftCompatibility(algo, 'cpp', oldUserEdited).status).toBe('incompatible-user-code');

    const newCompatible = buildStarterTemplate(algo, 'cpp');
    expect(detectDraftCompatibility(algo, 'cpp', newCompatible).status).toBe('compatible');
  });
});

describe('Real Multi-Language Harness Execution (C++, Python, Java)', () => {
  it('executes sll-length-search (ListNode*) across C++, Python, and Java + rejects wrong answer', () => {
    const algo = getAlgorithmById('sll-length-search')!;
    const sig = getProblemSignature(algo);
    const input = '5 8 12 19';
    const expected = '4';

    const cppCode = `class Solution {\npublic:\n    int getLength(ListNode* head) {\n        int c = 0;\n        while (head) { c++; head = head->next; }\n        return c;\n    }\n};`;
    const cppExec = buildHarnessedExecution(sig, 'cpp', cppCode, input);
    expect(compareHarnessOutputs(runCpp(cppExec.sourceCode, cppExec.stdin), expected)).toBe(true);

    const wrongCpp = `class Solution {\npublic:\n    int getLength(ListNode* head) { return 99; }\n};`;
    const wrongExec = buildHarnessedExecution(sig, 'cpp', wrongCpp, input);
    expect(compareHarnessOutputs(runCpp(wrongExec.sourceCode, wrongExec.stdin), expected)).toBe(false);

    const pyCode = `class Solution:\n    def getLength(self, head: Optional[ListNode]) -> int:\n        c = 0\n        while head:\n            c += 1\n            head = head.next\n        return c`;
    const pyExec = buildHarnessedExecution(sig, 'python', pyCode, input);
    expect(compareHarnessOutputs(runPython(pyExec.sourceCode, pyExec.stdin), expected)).toBe(true);

    const javaCode = `class Solution {\n    public int getLength(ListNode head) {\n        int c = 0;\n        while (head != null) { c++; head = head.next; }\n        return c;\n    }\n}`;
    const javaExec = buildHarnessedExecution(sig, 'java', javaCode, input);
    expect(compareHarnessOutputs(runJava(javaExec.sourceCode, javaExec.stdin), expected)).toBe(true);
  }, 15000);

  it('executes reverse-linked-list (ListNode* -> ListNode*) across C++, Python, and Java', () => {
    const algo = getAlgorithmById('reverse-linked-list')!;
    const sig = getProblemSignature(algo);
    const input = '[1,2,3,4,5]';
    const expected = '[5, 4, 3, 2, 1]';

    const cppCode = `class Solution {\npublic:\n    ListNode* reverseList(ListNode* head) {\n        ListNode* prev = nullptr;\n        while (head) { ListNode* nxt = head->next; head->next = prev; prev = head; head = nxt; }\n        return prev;\n    }\n};`;
    const cppExec = buildHarnessedExecution(sig, 'cpp', cppCode, input);
    expect(compareHarnessOutputs(runCpp(cppExec.sourceCode, cppExec.stdin), expected)).toBe(true);

    const pyCode = `class Solution:\n    def reverseList(self, head: Optional[ListNode]) -> Optional[ListNode]:\n        prev = None\n        while head:\n            nxt = head.next\n            head.next = prev\n            prev = head\n            head = nxt\n        return prev`;
    const pyExec = buildHarnessedExecution(sig, 'python', pyCode, input);
    expect(compareHarnessOutputs(runPython(pyExec.sourceCode, pyExec.stdin), expected)).toBe(true);

    const javaCode = `class Solution {\n    public ListNode reverseList(ListNode head) {\n        ListNode prev = null;\n        while (head != null) { ListNode nxt = head.next; head.next = prev; prev = head; head = nxt; }\n        return prev;\n    }\n}`;
    const javaExec = buildHarnessedExecution(sig, 'java', javaCode, input);
    expect(compareHarnessOutputs(runJava(javaExec.sourceCode, javaExec.stdin), expected)).toBe(true);
  }, 15000);

  it('executes linked-list-cycle (CyclicListNode) across C++, Python, and Java', () => {
    const algo = getAlgorithmById('linked-list-cycle')!;
    const sig = getProblemSignature(algo);
    const cppCode = `class Solution {\npublic:\n    bool hasCycle(ListNode* head) {\n        ListNode *s = head, *f = head;\n        while (f && f->next) { s = s->next; f = f->next->next; if (s == f) return true; }\n        return false;\n    }\n};`;
    const execTrue = buildHarnessedExecution(sig, 'cpp', cppCode, 'n=4, cyclePos=1');
    expect(compareHarnessOutputs(runCpp(execTrue.sourceCode, execTrue.stdin), 'true')).toBe(true);

    const execFalse = buildHarnessedExecution(sig, 'cpp', cppCode, 'n=4, cyclePos=-1');
    expect(compareHarnessOutputs(runCpp(execFalse.sourceCode, execFalse.stdin), 'false')).toBe(true);
  }, 15000);

  it('executes intersection-two-lists (shared tail nodes in memory) in C++ and Python', () => {
    const algo = getAlgorithmById('intersection-two-lists')!;
    const sig = getProblemSignature(algo);
    const input = '2 3 3\n4 1\n5 6 1\n8 4 5';

    const cppCode = `class Solution {\npublic:\n    ListNode* getIntersectionNode(ListNode* headA, ListNode* headB) {\n        ListNode *a = headA, *b = headB;\n        while (a != b) { a = a ? a->next : headB; b = b ? b->next : headA; }\n        return a;\n    }\n};`;
    const cppExec = buildHarnessedExecution(sig, 'cpp', cppCode, input);
    expect(compareHarnessOutputs(runCpp(cppExec.sourceCode, cppExec.stdin), '8')).toBe(true);

    const pyCode = `class Solution:\n    def getIntersectionNode(self, headA: Optional[ListNode], headB: Optional[ListNode]) -> Optional[ListNode]:\n        a, b = headA, headB\n        while a is not b:\n            a = a.next if a else headB\n            b = b.next if b else headA\n        return a`;
    const pyExec = buildHarnessedExecution(sig, 'python', pyCode, input);
    expect(compareHarnessOutputs(runPython(pyExec.sourceCode, pyExec.stdin), '8')).toBe(true);
  }, 15000);

  it('executes dll-insert-delete (DListNode* with prev & next) in C++', () => {
    const algo = getAlgorithmById('dll-insert-delete')!;
    const sig = getProblemSignature(algo);
    const cppCode = `class Solution {\npublic:\n    Node* reverseDLL(Node* head) {\n        Node* cur = head; Node* prev = nullptr;\n        while (cur) { prev = cur->prev; cur->prev = cur->next; cur->next = prev; head = cur; cur = cur->prev; }\n        return head;\n    }\n};`;
    const exec = buildHarnessedExecution(sig, 'cpp', cppCode, '1 2 3 4');
    expect(compareHarnessOutputs(runCpp(exec.sourceCode, exec.stdin), '4 3 2 1')).toBe(true);
  }, 15000);

  it('executes bt-max-depth and bt-invert-mirror (TreeNode level-order with null) in C++ & Python', () => {
    const maxDepthAlgo = getAlgorithmById('bt-max-depth')!;
    const maxDepthSig = getProblemSignature(maxDepthAlgo);
    const cppDepth = `class Solution {\npublic:\n    int maxDepth(TreeNode* root) { return root ? 1 + max(maxDepth(root->left), maxDepth(root->right)) : 0; }\n};`;
    const dExec = buildHarnessedExecution(maxDepthSig, 'cpp', cppDepth, '[3, 9, 20, null, null, 15, 7]');
    expect(compareHarnessOutputs(runCpp(dExec.sourceCode, dExec.stdin), '3')).toBe(true);

    const invertAlgo = getAlgorithmById('bt-invert-mirror')!;
    const invertSig = getProblemSignature(invertAlgo);
    const pyInvert = `class Solution:\n    def invertTree(self, root: Optional[TreeNode]) -> Optional[TreeNode]:\n        if not root: return None\n        root.left, root.right = self.invertTree(root.right), self.invertTree(root.left)\n        return root`;
    const iExec = buildHarnessedExecution(invertSig, 'python', pyInvert, '[4, 2, 7, 1, 3, 6, 9]');
    expect(compareHarnessOutputs(runPython(iExec.sourceCode, iExec.stdin), '[4, 7, 2, 9, 6, 3, 1]')).toBe(true);
  }, 15000);

  it('executes in-place void modification (move-zeros-end) in C++, Python, and Java', () => {
    const algo = getAlgorithmById('move-zeros-end')!;
    const sig = getProblemSignature(algo);
    const input = '[0, 1, 0, 3, 12]';
    const expected = '[1, 3, 12, 0, 0]';

    const cppCode = `class Solution {\npublic:\n    void moveZeroes(vector<int>& nums) {\n        int k = 0; for (int x : nums) if (x != 0) nums[k++] = x;\n        while (k < (int)nums.size()) nums[k++] = 0;\n    }\n};`;
    const cppExec = buildHarnessedExecution(sig, 'cpp', cppCode, input);
    expect(compareHarnessOutputs(runCpp(cppExec.sourceCode, cppExec.stdin), expected)).toBe(true);

    const pyCode = `class Solution:\n    def moveZeroes(self, nums: list[int]) -> None:\n        k = 0\n        for x in nums:\n            if x != 0:\n                nums[k] = x; k += 1\n        while k < len(nums):\n            nums[k] = 0; k += 1`;
    const pyExec = buildHarnessedExecution(sig, 'python', pyCode, input);
    expect(compareHarnessOutputs(runPython(pyExec.sourceCode, pyExec.stdin), expected)).toBe(true);

    const javaCode = `class Solution {\n    public void moveZeroes(int[] nums) {\n        int k = 0; for (int x : nums) if (x != 0) nums[k++] = x;\n        while (k < nums.length) nums[k++] = 0;\n    }\n}`;
    const javaExec = buildHarnessedExecution(sig, 'java', javaCode, input);
    expect(compareHarnessOutputs(runJava(javaExec.sourceCode, javaExec.stdin), expected)).toBe(true);
  }, 15000);
});
