import type { ParamType, ProblemSignature, ReturnType } from './types';
import type { SupportedLanguageId } from './languages';

export function isStandaloneProgram(code: string, lang: SupportedLanguageId): boolean {
  switch (lang) {
    case 'cpp':
    case 'c':
      return /\bint\s+main\s*\(/.test(code);
    case 'python':
      return /if\s+__name__\s*==\s*['"]__main__['"]/.test(code);
    case 'java':
      return /public\s+static\s+void\s+main\s*\(/.test(code);
    case 'javascript':
    case 'typescript':
      return /readFileSync\s*\(/.test(code);
    case 'go':
      return /\bpackage\s+main\b/.test(code) && /\bfunc\s+main\s*\(/.test(code);
    case 'rust':
      return /\bfn\s+main\s*\(/.test(code);
    case 'csharp':
      return /\bstatic\s+void\s+Main\s*\(/.test(code);
  }
}

function splitTopLevelAssignments(raw: string): string[] | null {
  if (!raw.includes('=')) return null;
  const parts: string[] = [];
  let depth = 0;
  let inQuotes = false;
  let quoteChar = '';
  let cur = '';
  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i]!;
    if (inQuotes) {
      cur += ch;
      if (ch === quoteChar && raw[i - 1] !== '\\') inQuotes = false;
    } else if (ch === '"' || ch === "'") {
      inQuotes = true;
      quoteChar = ch;
      cur += ch;
    } else if (ch === '[' || ch === '{' || ch === '(') {
      depth++;
      cur += ch;
    } else if (ch === ']' || ch === '}' || ch === ')') {
      depth = Math.max(0, depth - 1);
      cur += ch;
    } else if ((ch === ',' || ch === '\n' || ch === ';') && depth === 0) {
      if (cur.trim()) parts.push(cur.trim());
      cur = '';
    } else {
      cur += ch;
    }
  }
  if (cur.trim()) parts.push(cur.trim());
  const vals = parts
    .filter((p) => p.includes('='))
    .map((p) => p.slice(p.indexOf('=') + 1).trim());
  return vals.length > 0 ? vals : null;
}

function parseIntList(s: string): number[] {
  const matches = s.match(/-?\d+/g);
  return matches ? matches.map(Number) : [];
}

function parseDoubleList(s: string): number[] {
  const matches = s.match(/-?\d+(?:\.\d+)?/g);
  return matches ? matches.map(Number) : [];
}

function stripQuotes(s: string): string {
  const t = s.trim();
  if ((t.startsWith('"') && t.endsWith('"')) || (t.startsWith("'") && t.endsWith("'"))) {
    return t.slice(1, -1);
  }
  return t;
}

function parseValueForType(raw: string, type: ParamType): unknown {
  const t = raw.trim();
  switch (type) {
    case 'int':
    case 'long':
      return Number(t.match(/-?\d+/)?.[0] ?? 0);
    case 'double':
      return Number(t.match(/-?\d+(?:\.\d+)?/)?.[0] ?? 0);
    case 'bool':
      return t === 'true' || t === '1';
    case 'string':
      return stripQuotes(t);
    case 'int[]':
    case 'long[]':
    case 'ListNode':
    case 'TreeNode':
      return parseIntList(t);
    case 'string[]': {
      if (t.startsWith('[')) {
        try {
          const parsed = JSON.parse(t);
          if (Array.isArray(parsed)) return parsed.map(String);
        } catch {
          // fallback below
        }
      }
      return t ? t.split(/\s+/).map(stripQuotes) : [];
    }
    case 'int[][]': {
      if (t.startsWith('[')) {
        try {
          const parsed = JSON.parse(t);
          if (Array.isArray(parsed)) return parsed;
        } catch {
          // fallback below
        }
      }
      return [];
    }
    case 'string[][]':
      return [];
  }
}

export function parseRawTestInput(sig: ProblemSignature, rawInput: string): unknown[] {
  const trimmed = rawInput.trim();
  const assignments = splitTopLevelAssignments(trimmed);
  if (assignments && assignments.length === sig.params.length) {
    return sig.params.map((p, idx) => parseValueForType(assignments[idx]!, p.type));
  }

  // Single parameter
  if (sig.params.length === 1) {
    return [parseValueForType(trimmed, sig.params[0]!.type)];
  }

  // Multi-line inputs (e.g. "5 3\n1 2 8 4 9" for aggressive-cows / book-allocation)
  const lines = trimmed.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  if (
    lines.length === 2 &&
    sig.params.length === 2 &&
    sig.params[0]!.type === 'int[]' &&
    sig.params[1]!.type === 'int'
  ) {
    const header = parseIntList(lines[0]!);
    const body = parseIntList(lines[1]!);
    if (header.length === 2 && body.length === header[0]) {
      return [body, header[1]!];
    }
    // Or line 1 is array, line 2 is scalar target
    if (body.length === 1) {
      return [header, body[0]!];
    }
  }

  // Space-separated tokens fallback
  const allNums = parseDoubleList(trimmed);
  if (sig.params.every((p) => p.type === 'int' || p.type === 'long' || p.type === 'double')) {
    return sig.params.map((p, idx) => (p.type === 'double' ? allNums[idx] ?? 0 : Math.trunc(allNums[idx] ?? 0)));
  }

  // Array + trailing scalar(s)
  if (
    sig.params.length === 2 &&
    sig.params[0]!.type === 'int[]' &&
    sig.params[1]!.type === 'int' &&
    allNums.length >= 2
  ) {
    return [allNums.slice(0, -1).map(Math.trunc), Math.trunc(allNums[allNums.length - 1]!)];
  }

  // string[] + trailing string (e.g. Trie: "apple apple app banana")
  if (
    sig.params.length === 2 &&
    sig.params[0]!.type === 'string[]' &&
    sig.params[1]!.type === 'string'
  ) {
    const tokens = trimmed.split(/\s+/).filter(Boolean);
    if (tokens.length >= 2) {
      return [tokens.slice(0, -1), tokens[tokens.length - 1]!];
    }
  }

  // Fallback: distribute lines
  return sig.params.map((p, idx) => parseValueForType(lines[idx] ?? '', p.type));
}

export function encodeCanonicalInput(sig: ProblemSignature, values: unknown[]): string {
  const lines: string[] = [];
  sig.params.forEach((p, idx) => {
    const val = values[idx];
    switch (p.type) {
      case 'int':
      case 'long':
      case 'double':
        lines.push(String(Number(val ?? 0)));
        break;
      case 'bool':
        lines.push(val ? '1' : '0');
        break;
      case 'string':
        lines.push(String(val ?? ''));
        break;
      case 'int[]':
      case 'long[]':
      case 'ListNode':
      case 'TreeNode': {
        const arr = Array.isArray(val) ? val : [];
        lines.push(`${arr.length} ${arr.join(' ')}`.trim());
        break;
      }
      case 'string[]': {
        const arr = Array.isArray(val) ? val.map(String) : [];
        lines.push(String(arr.length));
        for (const s of arr) lines.push(s);
        break;
      }
      case 'int[][]': {
        const mat = Array.isArray(val) ? (val as number[][]) : [];
        lines.push(String(mat.length));
        for (const row of mat) {
          lines.push(`${row.length} ${row.join(' ')}`.trim());
        }
        break;
      }
      case 'string[][]': {
        const mat = Array.isArray(val) ? (val as string[][]) : [];
        lines.push(String(mat.length));
        for (const row of mat) {
          lines.push(String(row.length));
          for (const s of row) lines.push(s);
        }
        break;
      }
    }
  });
  return lines.join('\n');
}

function buildCppHarness(sig: ProblemSignature, userCode: string): string {
  const usesListNode = sig.params.some((p) => p.type === 'ListNode') || sig.returnType === 'ListNode';
  const usesTreeNode = sig.params.some((p) => p.type === 'TreeNode') || sig.returnType === 'TreeNode';

  const structDefs = [
    usesListNode
      ? `struct ListNode {\n    int val;\n    ListNode *next;\n    ListNode() : val(0), next(nullptr) {}\n    ListNode(int x) : val(x), next(nullptr) {}\n    ListNode(int x, ListNode *next) : val(x), next(next) {}\n};`
      : '',
    usesTreeNode
      ? `struct TreeNode {\n    int val;\n    TreeNode *left;\n    TreeNode *right;\n    TreeNode() : val(0), left(nullptr), right(nullptr) {}\n    TreeNode(int x) : val(x), left(nullptr), right(nullptr) {}\n    TreeNode(int x, TreeNode *left, TreeNode *right) : val(x), left(left), right(right) {}\n};`
      : '',
  ]
    .filter(Boolean)
    .join('\n');

  const helpers = `
vector<int> __readIntVec() {
    int n = 0; if (!(cin >> n)) return {};
    vector<int> v(n); for (int i = 0; i < n; i++) cin >> v[i];
    return v;
}
vector<long long> __readLongVec() {
    int n = 0; if (!(cin >> n)) return {};
    vector<long long> v(n); for (int i = 0; i < n; i++) cin >> v[i];
    return v;
}
vector<string> __readStrVec() {
    int n = 0; if (!(cin >> n)) return {};
    string dummy; getline(cin, dummy);
    vector<string> v(n); for (int i = 0; i < n; i++) getline(cin, v[i]);
    return v;
}
vector<vector<int>> __readIntMat() {
    int r = 0; if (!(cin >> r)) return {};
    vector<vector<int>> m(r);
    for (int i = 0; i < r; i++) m[i] = __readIntVec();
    return m;
}
${
  usesListNode
    ? `ListNode* __buildList(const vector<int>& a) {
    ListNode dummy(0); ListNode* tail = &dummy;
    for (int x : a) { tail->next = new ListNode(x); tail = tail->next; }
    return dummy.next;
}
void __printList(ListNode* head) {
    cout << "["; bool first = true;
    while (head) { if (!first) cout << ", "; cout << head->val; first = false; head = head->next; }
    cout << "]";
}`
    : ''
}
${
  usesTreeNode
    ? `TreeNode* __buildTree(const vector<int>& a) {
    if (a.empty()) return nullptr;
    vector<TreeNode*> nodes(a.size(), nullptr);
    for (size_t i = 0; i < a.size(); i++) nodes[i] = new TreeNode(a[i]);
    for (size_t i = 0; i < a.size(); i++) {
        size_t l = 2 * i + 1, r = 2 * i + 2;
        if (l < a.size()) nodes[i]->left = nodes[l];
        if (r < a.size()) nodes[i]->right = nodes[r];
    }
    return nodes[0];
}`
    : ''
}`;

  const readStmts: string[] = [];
  const callArgs: string[] = [];
  sig.params.forEach((p, idx) => {
    const varName = `__p${idx}`;
    callArgs.push(varName);
    switch (p.type) {
      case 'int':
        readStmts.push(`int ${varName} = 0; cin >> ${varName};`);
        break;
      case 'long':
        readStmts.push(`long long ${varName} = 0; cin >> ${varName};`);
        break;
      case 'double':
        readStmts.push(`double ${varName} = 0; cin >> ${varName};`);
        break;
      case 'bool':
        readStmts.push(`int __b${idx} = 0; cin >> __b${idx}; bool ${varName} = __b${idx} != 0;`);
        break;
      case 'string':
        readStmts.push(`string ${varName}; getline(cin >> ws, ${varName});`);
        break;
      case 'int[]':
        readStmts.push(`vector<int> ${varName} = __readIntVec();`);
        break;
      case 'long[]':
        readStmts.push(`vector<long long> ${varName} = __readLongVec();`);
        break;
      case 'string[]':
        readStmts.push(`vector<string> ${varName} = __readStrVec();`);
        break;
      case 'int[][]':
        readStmts.push(`vector<vector<int>> ${varName} = __readIntMat();`);
        break;
      case 'ListNode':
        readStmts.push(`ListNode* ${varName} = __buildList(__readIntVec());`);
        break;
      case 'TreeNode':
        readStmts.push(`TreeNode* ${varName} = __buildTree(__readIntVec());`);
        break;
      default:
        readStmts.push(`vector<int> ${varName};`);
    }
  });

  const call = `__sol.${sig.functionName}(${callArgs.join(', ')})`;
  let printStmt = '';
  switch (sig.returnType) {
    case 'void':
      printStmt = `${call};`;
      break;
    case 'bool':
      printStmt = `cout << (${call} ? "true" : "false");`;
      break;
    case 'int[]':
    case 'long[]':
      printStmt = `auto __res = ${call}; cout << "["; for (size_t i = 0; i < __res.size(); i++) { if (i) cout << ", "; cout << __res[i]; } cout << "]";`;
      break;
    case 'int[][]':
      printStmt = `auto __res = ${call}; cout << "["; for (size_t i = 0; i < __res.size(); i++) { if (i) cout << ", "; cout << "["; for (size_t j = 0; j < __res[i].size(); j++) { if (j) cout << ", "; cout << __res[i][j]; } cout << "]"; } cout << "]";`;
      break;
    case 'ListNode':
      printStmt = `__printList(${call});`;
      break;
    default:
      printStmt = `cout << ${call};`;
  }

  return `#include <bits/stdc++.h>
using namespace std;
${structDefs}
${userCode}
${helpers}
int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    ${readStmts.join('\n    ')}
    Solution __sol;
    ${printStmt}
    return 0;
}
`;
}

function buildPythonHarness(sig: ProblemSignature, userCode: string): string {
  const usesListNode = sig.params.some((p) => p.type === 'ListNode') || sig.returnType === 'ListNode';
  const usesTreeNode = sig.params.some((p) => p.type === 'TreeNode') || sig.returnType === 'TreeNode';

  const defs = [
    usesListNode
      ? `class ListNode:\n    def __init__(self, val=0, next=None):\n        self.val = val\n        self.next = next\ndef __build_list(a):\n    d = ListNode(0)\n    t = d\n    for x in a:\n        t.next = ListNode(x)\n        t = t.next\n    return d.next\ndef __ser_list(h):\n    out = []\n    while h:\n        out.append(h.val)\n        h = h.next\n    return json.dumps(out)`
      : '',
    usesTreeNode
      ? `class TreeNode:\n    def __init__(self, val=0, left=None, right=None):\n        self.val = val\n        self.left = left\n        self.right = right\ndef __build_tree(a):\n    if not a:\n        return None\n    nodes = [TreeNode(x) for x in a]\n    for i in range(len(a)):\n        if 2*i+1 < len(a): nodes[i].left = nodes[2*i+1]\n        if 2*i+2 < len(a): nodes[i].right = nodes[2*i+2]\n    return nodes[0]`
      : '',
  ]
    .filter(Boolean)
    .join('\n');

  const reads = sig.params
    .map((p, i) => {
      switch (p.type) {
        case 'int':
        case 'long':
          return `__p${i} = int(__next_line())`;
        case 'double':
          return `__p${i} = float(__next_line())`;
        case 'bool':
          return `__p${i} = __next_line() == '1'`;
        case 'string':
          return `__p${i} = __next_line()`;
        case 'int[]':
        case 'long[]':
          return `__p${i} = list(map(int, __next_line().split()))[1:]`;
        case 'ListNode':
          return `__p${i} = __build_list(list(map(int, __next_line().split()))[1:])`;
        case 'TreeNode':
          return `__p${i} = __build_tree(list(map(int, __next_line().split()))[1:])`;
        case 'string[]':
          return `__cnt${i} = int(__next_line()); __p${i} = [__next_line() for _ in range(__cnt${i})]`;
        case 'int[][]':
          return `__r${i} = int(__next_line()); __p${i} = [list(map(int, __next_line().split()))[1:] for _ in range(__r${i})]`;
        default:
          return `__p${i} = []`;
      }
    })
    .join('\n    ');

  const call = `Solution().${sig.functionName}(${sig.params.map((_, i) => `__p${i}`).join(', ')})`;
  let outExpr = `print(__res)`;
  if (sig.returnType === 'bool') outExpr = `print('true' if __res else 'false')`;
  else if (sig.returnType === 'int[]' || sig.returnType === 'long[]' || sig.returnType === 'int[][]') {
    outExpr = `print(json.dumps(__res))`;
  } else if (sig.returnType === 'ListNode') {
    outExpr = `print(__ser_list(__res))`;
  }

  return `from typing import List, Optional, Dict, Set, Tuple
import sys, json, math, heapq, collections

${defs}
${userCode}

if __name__ == "__main__":
    __lines = sys.stdin.read().splitlines()
    __idx = 0
    def __next_line():
        global __idx
        val = __lines[__idx] if __idx < len(__lines) else ""
        __idx += 1
        return val
    ${reads}
    __res = ${call}
    ${outExpr}
`;
}

function buildJavaHarness(sig: ProblemSignature, userCode: string): string {
  const usesListNode = sig.params.some((p) => p.type === 'ListNode') || sig.returnType === 'ListNode';
  const usesTreeNode = sig.params.some((p) => p.type === 'TreeNode') || sig.returnType === 'TreeNode';

  const defs = [
    usesListNode
      ? `class ListNode { int val; ListNode next; ListNode(int x) { val = x; } }`
      : '',
    usesTreeNode
      ? `class TreeNode { int val; TreeNode left, right; TreeNode(int x) { val = x; } }`
      : '',
  ]
    .filter(Boolean)
    .join('\n');

  const reads = sig.params
    .map((p, i) => {
      switch (p.type) {
        case 'int':
          return `int __p${i} = Integer.parseInt(sc.nextLine().trim());`;
        case 'long':
          return `long __p${i} = Long.parseLong(sc.nextLine().trim());`;
        case 'double':
          return `double __p${i} = Double.parseDouble(sc.nextLine().trim());`;
        case 'bool':
          return `boolean __p${i} = sc.nextLine().trim().equals("1");`;
        case 'string':
          return `String __p${i} = sc.hasNextLine() ? sc.nextLine() : "";`;
        case 'int[]':
          return `int[] __p${i} = __readIntArr(sc);`;
        case 'string[]':
          return `int __c${i} = Integer.parseInt(sc.nextLine().trim()); String[] __p${i} = new String[__c${i}]; for (int j=0;j<__c${i};j++) __p${i}[j]=sc.nextLine();`;
        case 'ListNode':
          return `ListNode __p${i} = __buildList(__readIntArr(sc));`;
        case 'TreeNode':
          return `TreeNode __p${i} = __buildTree(__readIntArr(sc));`;
        default:
          return `int[] __p${i} = new int[0];`;
      }
    })
    .join('\n        ');

  const call = `new Solution().${sig.functionName}(${sig.params.map((_, i) => `__p${i}`).join(', ')})`;
  let printCode = `System.out.print(${call});`;
  if (sig.returnType === 'int[]') {
    printCode = `System.out.print(Arrays.toString(${call}));`;
  } else if (sig.returnType === 'int[][]') {
    printCode = `System.out.print(Arrays.deepToString(${call}));`;
  } else if (sig.returnType === 'ListNode') {
    printCode = `__printList(${call});`;
  }

  return `import java.util.*;

${defs}
${userCode}

public class Main {
    static int[] __readIntArr(Scanner sc) {
        if (!sc.hasNextLine()) return new int[0];
        String[] parts = sc.nextLine().trim().split("\\\\s+");
        if (parts.length == 0 || parts[0].isEmpty()) return new int[0];
        int n = Integer.parseInt(parts[0]);
        int[] a = new int[n];
        for (int i = 0; i < n && i + 1 < parts.length; i++) a[i] = Integer.parseInt(parts[i + 1]);
        return a;
    }
    ${
      usesListNode
        ? `static ListNode __buildList(int[] a) {
        ListNode d = new ListNode(0), t = d;
        for (int x : a) { t.next = new ListNode(x); t = t.next; }
        return d.next;
    }
    static void __printList(ListNode h) {
        StringBuilder sb = new StringBuilder("[");
        while (h != null) { if (sb.length() > 1) sb.append(", "); sb.append(h.val); h = h.next; }
        sb.append("]");
        System.out.print(sb.toString());
    }`
        : ''
    }
    ${
      usesTreeNode
        ? `static TreeNode __buildTree(int[] a) {
        if (a.length == 0) return null;
        TreeNode[] nodes = new TreeNode[a.length];
        for (int i = 0; i < a.length; i++) nodes[i] = new TreeNode(a[i]);
        for (int i = 0; i < a.length; i++) {
            if (2*i+1 < a.length) nodes[i].left = nodes[2*i+1];
            if (2*i+2 < a.length) nodes[i].right = nodes[2*i+2];
        }
        return nodes[0];
    }`
        : ''
    }
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        ${reads}
        ${printCode}
    }
}
`;
}

function buildJsHarness(sig: ProblemSignature, userCode: string): string {
  const reads = sig.params
    .map((p, i) => {
      switch (p.type) {
        case 'int':
        case 'long':
        case 'double':
          return `const __p${i} = Number(__nextLine());`;
        case 'bool':
          return `const __p${i} = __nextLine() === '1';`;
        case 'string':
          return `const __p${i} = __nextLine();`;
        case 'int[]':
        case 'long[]':
          return `const __p${i} = __nextLine().split(/\\s+/).filter(Boolean).slice(1).map(Number);`;
        case 'string[]':
          return `const __c${i} = Number(__nextLine()); const __p${i} = Array.from({length: __c${i}}, () => __nextLine());`;
        case 'int[][]':
          return `const __r${i} = Number(__nextLine()); const __p${i} = Array.from({length: __r${i}}, () => __nextLine().split(/\\s+/).filter(Boolean).slice(1).map(Number));`;
        default:
          return `const __p${i} = [];`;
      }
    })
    .join('\n');

  const call = `${sig.functionName}(${sig.params.map((_, i) => `__p${i}`).join(', ')})`;
  const printExpr =
    sig.returnType === 'int[]' || sig.returnType === 'long[]' || sig.returnType === 'int[][]'
      ? `JSON.stringify(__res)`
      : `String(__res)`;

  return `${userCode}
const __fs = require('fs');
const __lines = __fs.readFileSync(0, 'utf8').split(/\\r?\\n/);
let __idx = 0;
const __nextLine = () => (__idx < __lines.length ? __lines[__idx++] : '');
${reads}
const __res = ${call};
process.stdout.write(${printExpr});
`;
}

function buildCHarness(sig: ProblemSignature, userCode: string): string {
  const reads: string[] = [];
  const args: string[] = [];
  sig.params.forEach((p, i) => {
    if (p.type === 'int[]') {
      reads.push(`int __n${i} = 0; scanf("%d", &__n${i}); int* __p${i} = (int*)malloc(sizeof(int) * (__n${i} > 0 ? __n${i} : 1)); for (int j = 0; j < __n${i}; j++) scanf("%d", &__p${i}[j]);`);
      args.push(`__p${i}`, `__n${i}`);
    } else if (p.type === 'string') {
      reads.push(`char __p${i}[8192] = {0}; scanf(" %[^\\n]", __p${i});`);
      args.push(`__p${i}`);
    } else if (p.type === 'long') {
      reads.push(`long long __p${i} = 0; scanf("%lld", &__p${i});`);
      args.push(`__p${i}`);
    } else if (p.type === 'double') {
      reads.push(`double __p${i} = 0; scanf("%lf", &__p${i});`);
      args.push(`__p${i}`);
    } else if (p.type === 'bool') {
      reads.push(`int __b${i} = 0; scanf("%d", &__b${i}); bool __p${i} = __b${i} != 0;`);
      args.push(`__p${i}`);
    } else {
      reads.push(`int __p${i} = 0; scanf("%d", &__p${i});`);
      args.push(`__p${i}`);
    }
  });

  const returnsArr = sig.returnType === 'int[]';
  if (returnsArr) args.push('&__retSize');

  let printCode = `printf("%d", ${sig.functionName}(${args.join(', ')}));`;
  if (sig.returnType === 'long') printCode = `printf("%lld", ${sig.functionName}(${args.join(', ')}));`;
  else if (sig.returnType === 'double') printCode = `printf("%g", ${sig.functionName}(${args.join(', ')}));`;
  else if (sig.returnType === 'bool') printCode = `printf("%s", ${sig.functionName}(${args.join(', ')}) ? "true" : "false");`;
  else if (returnsArr) {
    printCode = `int __retSize = 0; int* __res = ${sig.functionName}(${args.join(', ')}); printf("["); for (int i = 0; i < __retSize; i++) { if (i) printf(", "); printf("%d", __res[i]); } printf("]");`;
  }

  return `#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>
#include <string.h>

${userCode}

int main(void) {
    ${reads.join('\n    ')}
    ${printCode}
    return 0;
}
`;
}

export function buildHarnessedExecution(
  sig: ProblemSignature,
  lang: SupportedLanguageId,
  userCode: string,
  rawInput: string
): { sourceCode: string; stdin: string; harnessed: boolean } {
  if (isStandaloneProgram(userCode, lang)) {
    return { sourceCode: userCode, stdin: rawInput, harnessed: false };
  }

  const parsedValues = parseRawTestInput(sig, rawInput);
  const canonicalStdin = encodeCanonicalInput(sig, parsedValues);

  switch (lang) {
    case 'cpp':
      return { sourceCode: buildCppHarness(sig, userCode), stdin: canonicalStdin, harnessed: true };
    case 'python':
      return { sourceCode: buildPythonHarness(sig, userCode), stdin: canonicalStdin, harnessed: true };
    case 'java':
      return { sourceCode: buildJavaHarness(sig, userCode), stdin: canonicalStdin, harnessed: true };
    case 'javascript':
      return { sourceCode: buildJsHarness(sig, userCode), stdin: canonicalStdin, harnessed: true };
    case 'c':
      return { sourceCode: buildCHarness(sig, userCode), stdin: canonicalStdin, harnessed: true };
    default:
      // TypeScript, Go, Rust, C#: return unharnessed if standalone not provided
      return { sourceCode: userCode, stdin: rawInput, harnessed: false };
  }
}

export function compareHarnessOutputs(
  actual: string,
  expected: string,
  comparator: ProblemSignature['outputComparator'] = 'exact'
): boolean {
  const a = actual.trim();
  const e = expected.trim();
  if (a === e) return true;

  const norm = (s: string) => s.replace(/\s+/g, ' ').replace(/\[\s+/g, '[').replace(/\s+\]/g, ']').replace(/,\s*/g, ', ').trim();
  if (norm(a) === norm(e)) return true;

  // Handle "[0, 1]" vs "0 1"
  const aNums = a.match(/-?\d+(?:\.\d+)?/g);
  const eNums = e.match(/-?\d+(?:\.\d+)?/g);

  if (comparator === 'float-1e-4' && aNums && eNums && aNums.length === eNums.length) {
    return aNums.every((v, i) => Math.abs(Number(v) - Number(eNums[i])) <= 1e-4);
  }

  if (comparator === 'unordered-int-array' && aNums && eNums && aNums.length === eNums.length) {
    const sa = [...aNums].map(Number).sort((x, y) => x - y);
    const se = [...eNums].map(Number).sort((x, y) => x - y);
    return sa.every((v, i) => v === se[i]);
  }

  return false;
}
