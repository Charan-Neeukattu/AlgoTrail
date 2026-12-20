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

function parseTreeList(s: string): Array<number | null> {
  const cleaned = s.replace(/[\[\],]/g, ' ').trim();
  if (!cleaned) return [];
  const out: Array<number | null> = [];
  for (const tok of cleaned.split(/\s+/)) {
    if (tok === 'null' || tok === 'None' || tok === 'N' || tok === '-999') {
      out.push(null);
    } else if (/^-?\d+$/.test(tok)) {
      out.push(Number(tok));
    }
  }
  return out;
}

function parseCyclicListInput(s: string): { values: number[]; pos: number } {
  const trimmed = s.trim();
  // Format: "n=4, cyclePos=1"
  if (/n\s*=\s*\d+/.test(trimmed) && /cyclePos\s*=\s*-?\d+/.test(trimmed)) {
    const n = Number(trimmed.match(/n\s*=\s*(\d+)/)?.[1] ?? 4);
    const pos = Number(trimmed.match(/cyclePos\s*=\s*(-?\d+)/)?.[1] ?? -1);
    const values = Array.from({ length: n }, (_, i) => i + 1);
    return { values, pos };
  }
  const lines = trimmed.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  if (lines.length === 2) {
    const header = parseIntList(lines[0]!);
    const body = parseIntList(lines[1]!);
    if (header.length === 2 && body.length === header[0]) {
      return { values: body, pos: header[1]! };
    }
  }
  const nums = parseIntList(trimmed);
  if (nums.length >= 2) {
    return { values: nums.slice(1), pos: nums[0]! };
  }
  return { values: nums, pos: -1 };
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
    case 'DListNode':
    case 'RandomNode':
      return parseIntList(t);
    case 'CyclicListNode':
      return parseCyclicListInput(t);
    case 'TreeNode':
      return parseTreeList(t);
    case 'double[]':
      return parseDoubleList(t);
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
      // Handle "1-3, 2-6, 8-10"
      if (/\d+-\d+/.test(t)) {
        return t
          .split(',')
          .map((seg) => parseIntList(seg))
          .filter((pair) => pair.length >= 2);
      }
      return [];
    }
    case 'char[][]':
    case 'string[][]': {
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
  }
}

export function parseRawTestInput(sig: ProblemSignature, rawInput: string): unknown[] {
  const trimmed = rawInput.trim();

  // Special mode: intersecting-lists ("2 3 3\n4 1\n5 6 1\n8 4 5")
  if (sig.inputMode === 'intersecting-lists' && sig.params.length === 2) {
    const lines = trimmed.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    if (lines.length === 4) {
      return [
        {
          listA: parseIntList(lines[1]!),
          listB: parseIntList(lines[2]!),
          common: parseIntList(lines[3]!),
        },
        [],
      ];
    }
  }

  const assignments = splitTopLevelAssignments(trimmed);
  if (assignments && assignments.length === sig.params.length) {
    return sig.params.map((p, idx) => parseValueForType(assignments[idx]!, p.type));
  }

  // Single parameter
  if (sig.params.length === 1) {
    return [parseValueForType(trimmed, sig.params[0]!.type)];
  }

  // Multi-line inputs (e.g. "5 3\n1 2 8 4 9" for aggressive-cows / book-allocation / remove-nth-from-end)
  const lines = trimmed.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  if (
    lines.length === 2 &&
    sig.params.length === 2 &&
    (sig.params[0]!.type === 'int[]' || sig.params[0]!.type === 'ListNode') &&
    sig.params[1]!.type === 'int'
  ) {
    const header = parseIntList(lines[0]!);
    const body = parseIntList(lines[1]!);
    if (header.length === 2 && body.length === header[0]) {
      return [body, header[1]!];
    }
    if (body.length === 1) {
      return [header, body[0]!];
    }
  }

  // Two ListNode or two TreeNode inputs given as a single flat list (e.g. "2 4 3 5 6 4" or "1 2 3 1 2 3")
  if (
    sig.params.length === 2 &&
    ((sig.params[0]!.type === 'ListNode' && sig.params[1]!.type === 'ListNode') ||
      (sig.params[0]!.type === 'TreeNode' && sig.params[1]!.type === 'TreeNode'))
  ) {
    const all = sig.params[0]!.type === 'TreeNode' ? parseTreeList(trimmed) : parseIntList(trimmed);
    const mid = Math.floor(all.length / 2);
    return [all.slice(0, mid), all.slice(mid)];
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
  if (sig.inputMode === 'intersecting-lists' && values[0] && typeof values[0] === 'object') {
    const obj = values[0] as { listA?: number[]; listB?: number[]; common?: number[] };
    const a = obj.listA ?? [];
    const b = obj.listB ?? [];
    const c = obj.common ?? [];
    return [
      `${a.length} ${a.join(' ')}`.trim(),
      `${b.length} ${b.join(' ')}`.trim(),
      `${c.length} ${c.join(' ')}`.trim(),
    ].join('\n');
  }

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
      case 'double[]':
      case 'ListNode':
      case 'DListNode':
      case 'RandomNode': {
        const arr = Array.isArray(val) ? val : [];
        lines.push(`${arr.length} ${arr.join(' ')}`.trim());
        break;
      }
      case 'CyclicListNode': {
        const obj = (val && typeof val === 'object' ? val : { values: [], pos: -1 }) as {
          values?: number[];
          pos?: number;
        };
        const arr = Array.isArray(obj.values) ? obj.values : [];
        const pos = typeof obj.pos === 'number' ? obj.pos : -1;
        lines.push(String(pos));
        lines.push(`${arr.length} ${arr.join(' ')}`.trim());
        break;
      }
      case 'TreeNode': {
        const arr = Array.isArray(val) ? val : [];
        const tokens = arr.map((x) => (x === null || x === undefined ? 'null' : String(x)));
        lines.push(`${tokens.length} ${tokens.join(' ')}`.trim());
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
      case 'char[][]':
      case 'string[][]': {
        const mat = Array.isArray(val) ? (val as string[][]) : [];
        lines.push(String(mat.length));
        for (const row of mat) {
          lines.push(String(row.length));
          for (const s of row) lines.push(String(s));
        }
        break;
      }
    }
  });
  return lines.join('\n');
}

function buildCppHarness(sig: ProblemSignature, userCode: string): string {
  const usesListNode =
    sig.params.some((p) => p.type === 'ListNode' || p.type === 'CyclicListNode') ||
    sig.returnType === 'ListNode' ||
    sig.returnType === 'CyclicListNode';
  const usesDListNode =
    sig.params.some((p) => p.type === 'DListNode') || sig.returnType === 'DListNode';
  const usesRandomNode =
    sig.params.some((p) => p.type === 'RandomNode') || sig.returnType === 'RandomNode';
  const usesTreeNode = sig.params.some((p) => p.type === 'TreeNode') || sig.returnType === 'TreeNode';

  const structDefs = [
    usesListNode
      ? `struct ListNode {\n    int val;\n    ListNode *next;\n    ListNode() : val(0), next(nullptr) {}\n    ListNode(int x) : val(x), next(nullptr) {}\n    ListNode(int x, ListNode *next) : val(x), next(next) {}\n};`
      : '',
    usesDListNode
      ? `struct Node {\n    int val;\n    Node *prev;\n    Node *next;\n    Node() : val(0), prev(nullptr), next(nullptr) {}\n    Node(int x) : val(x), prev(nullptr), next(nullptr) {}\n};`
      : '',
    usesRandomNode
      ? `struct Node {\n    int val;\n    Node *next;\n    Node *random;\n    Node(int x) : val(x), next(nullptr), random(nullptr) {}\n};`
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
vector<double> __readDoubleVec() {
    int n = 0; if (!(cin >> n)) return {};
    vector<double> v(n); for (int i = 0; i < n; i++) cin >> v[i];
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
ListNode* __buildCyclicList(int pos, const vector<int>& a) {
    if (a.empty()) return nullptr;
    vector<ListNode*> nodes;
    for (int x : a) nodes.push_back(new ListNode(x));
    for (size_t i = 0; i + 1 < nodes.size(); i++) nodes[i]->next = nodes[i + 1];
    if (pos >= 0 && pos < (int)nodes.size()) nodes.back()->next = nodes[pos];
    return nodes[0];
}
pair<ListNode*, ListNode*> __buildIntersectingLists(const vector<int>& a, const vector<int>& b, const vector<int>& c) {
    ListNode* common = __buildList(c);
    ListNode* ha = __buildList(a);
    ListNode* hb = __buildList(b);
    if (!ha) ha = common; else { ListNode* t = ha; while (t->next) t = t->next; t->next = common; }
    if (!hb) hb = common; else { ListNode* t = hb; while (t->next) t = t->next; t->next = common; }
    return {ha, hb};
}
void __printList(ListNode* head) {
    cout << "["; bool first = true; unordered_set<ListNode*> seen;
    while (head && !seen.count(head) && seen.size() < 1000) {
        seen.insert(head);
        if (!first) { cout << ", "; }
        cout << head->val; first = false; head = head->next;
    }
    cout << "]";
}`
    : ''
}
${
  usesDListNode
    ? `Node* __buildDList(const vector<int>& a) {
    Node dummy(0); Node* tail = &dummy;
    for (int x : a) { Node* n = new Node(x); tail->next = n; n->prev = tail; tail = n; }
    if (dummy.next) dummy.next->prev = nullptr;
    return dummy.next;
}
void __printDList(Node* head) {
    cout << "["; bool first = true; unordered_set<Node*> seen;
    while (head && !seen.count(head) && seen.size() < 1000) {
        seen.insert(head);
        if (!first) { cout << ", "; }
        cout << head->val; first = false; head = head->next;
    }
    cout << "]";
}`
    : ''
}
${
  usesRandomNode
    ? `Node* __buildRandomList(const vector<int>& a) {
    Node dummy(0); Node* tail = &dummy;
    for (int x : a) { tail->next = new Node(x); tail = tail->next; }
    return dummy.next;
}
void __printRandomList(Node* head) {
    cout << "["; bool first = true; unordered_set<Node*> seen;
    while (head && !seen.count(head) && seen.size() < 1000) {
        seen.insert(head);
        if (!first) { cout << ", "; }
        cout << head->val; first = false; head = head->next;
    }
    cout << "]";
}`
    : ''
}
${
  usesTreeNode
    ? `TreeNode* __buildTreeFromTokens() {
    int n = 0; if (!(cin >> n) || n == 0) return nullptr;
    vector<string> toks(n);
    for (int i = 0; i < n; i++) cin >> toks[i];
    if (toks[0] == "null") return nullptr;
    TreeNode* root = new TreeNode(stoi(toks[0]));
    queue<TreeNode*> q; q.push(root);
    int idx = 1;
    while (!q.empty() && idx < n) {
        TreeNode* cur = q.front(); q.pop();
        if (idx < n && toks[idx] != "null") { cur->left = new TreeNode(stoi(toks[idx])); q.push(cur->left); }
        idx++;
        if (idx < n && toks[idx] != "null") { cur->right = new TreeNode(stoi(toks[idx])); q.push(cur->right); }
        idx++;
    }
    return root;
}
void __printTree(TreeNode* root) {
    if (!root) { cout << "[]"; return; }
    vector<string> out; queue<TreeNode*> q; q.push(root);
    while (!q.empty()) {
        TreeNode* cur = q.front(); q.pop();
        if (cur) { out.push_back(to_string(cur->val)); q.push(cur->left); q.push(cur->right); }
        else out.push_back("null");
    }
    while (!out.empty() && out.back() == "null") out.pop_back();
    cout << "["; for (size_t i = 0; i < out.size(); i++) { if (i) cout << ", "; cout << out[i]; } cout << "]";
}`
    : ''
}`;

  const readStmts: string[] = [];
  const callArgs: string[] = [];
  if (sig.inputMode === 'intersecting-lists' && sig.params.length === 2) {
    readStmts.push(`auto __va = __readIntVec(); auto __vb = __readIntVec(); auto __vc = __readIntVec();`);
    readStmts.push(`auto __pair = __buildIntersectingLists(__va, __vb, __vc);`);
    readStmts.push(`ListNode* __p0 = __pair.first; ListNode* __p1 = __pair.second;`);
    callArgs.push('__p0', '__p1');
  } else {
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
        case 'double[]':
          readStmts.push(`vector<double> ${varName} = __readDoubleVec();`);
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
        case 'CyclicListNode':
          readStmts.push(`int __pos${idx} = -1; cin >> __pos${idx}; ListNode* ${varName} = __buildCyclicList(__pos${idx}, __readIntVec());`);
          break;
        case 'DListNode':
          readStmts.push(`Node* ${varName} = __buildDList(__readIntVec());`);
          break;
        case 'RandomNode':
          readStmts.push(`Node* ${varName} = __buildRandomList(__readIntVec());`);
          break;
        case 'TreeNode':
          readStmts.push(`TreeNode* ${varName} = __buildTreeFromTokens();`);
          break;
        default:
          readStmts.push(`vector<int> ${varName};`);
      }
    });
  }

  const call = `__sol.${sig.functionName}(${callArgs.join(', ')})`;
  let printStmt = '';
  if (sig.returnType === 'void') {
    const idx = sig.inPlaceParamIndex ?? 0;
    const pType = sig.params[idx]?.type;
    const targetVar = `__p${idx}`;
    if (pType === 'int[]' || pType === 'long[]') {
      printStmt = `${call}; cout << "["; for (size_t i = 0; i < ${targetVar}.size(); i++) { if (i) cout << ", "; cout << ${targetVar}[i]; } cout << "]";`;
    } else if (pType === 'int[][]') {
      printStmt = `${call}; cout << "["; for (size_t i = 0; i < ${targetVar}.size(); i++) { if (i) cout << ", "; cout << "["; for (size_t j = 0; j < ${targetVar}[i].size(); j++) { if (j) cout << ", "; cout << ${targetVar}[i][j]; } cout << "]"; } cout << "]";`;
    } else if (pType === 'TreeNode') {
      printStmt = `${call}; __printTree(${targetVar});`;
    } else if (pType === 'ListNode') {
      printStmt = `${call}; __printList(${targetVar});`;
    } else {
      printStmt = `${call};`;
    }
  } else {
    switch (sig.returnType) {
      case 'bool':
        printStmt = `cout << (${call} ? "true" : "false");`;
        break;
      case 'int[]':
      case 'long[]':
      case 'double[]':
        printStmt = `auto __res = ${call}; cout << "["; for (size_t i = 0; i < __res.size(); i++) { if (i) cout << ", "; cout << __res[i]; } cout << "]";`;
        break;
      case 'string[]':
        printStmt = `auto __res = ${call}; cout << "["; for (size_t i = 0; i < __res.size(); i++) { if (i) cout << ", "; cout << __res[i]; } cout << "]";`;
        break;
      case 'int[][]':
        printStmt = `auto __res = ${call}; cout << "["; for (size_t i = 0; i < __res.size(); i++) { if (i) cout << ", "; cout << "["; for (size_t j = 0; j < __res[i].size(); j++) { if (j) cout << ", "; cout << __res[i][j]; } cout << "]"; } cout << "]";`;
        break;
      case 'ListNode':
        printStmt =
          sig.inputMode === 'intersecting-lists'
            ? `ListNode* __res = ${call}; cout << (__res ? to_string(__res->val) : "null");`
            : `__printList(${call});`;
        break;
      case 'DListNode':
        printStmt = `__printDList(${call});`;
        break;
      case 'RandomNode':
        printStmt = `__printRandomList(${call});`;
        break;
      case 'TreeNode':
        printStmt = `__printTree(${call});`;
        break;
      default:
        printStmt = `cout << ${call};`;
    }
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
  const usesListNode =
    sig.params.some((p) => p.type === 'ListNode' || p.type === 'CyclicListNode') ||
    sig.returnType === 'ListNode' ||
    sig.returnType === 'CyclicListNode';
  const usesDListNode =
    sig.params.some((p) => p.type === 'DListNode') || sig.returnType === 'DListNode';
  const usesRandomNode =
    sig.params.some((p) => p.type === 'RandomNode') || sig.returnType === 'RandomNode';
  const usesTreeNode = sig.params.some((p) => p.type === 'TreeNode') || sig.returnType === 'TreeNode';

  const defs = [
    usesListNode
      ? `class ListNode:\n    def __init__(self, val=0, next=None):\n        self.val = val\n        self.next = next\ndef __build_list(a):\n    d = ListNode(0)\n    t = d\n    for x in a:\n        t.next = ListNode(x)\n        t = t.next\n    return d.next\ndef __build_cyclic_list(pos, a):\n    if not a:\n        return None\n    nodes = [ListNode(x) for x in a]\n    for i in range(len(nodes) - 1):\n        nodes[i].next = nodes[i + 1]\n    if 0 <= pos < len(nodes):\n        nodes[-1].next = nodes[pos]\n    return nodes[0]\ndef __build_intersecting_lists(a, b, c):\n    common = __build_list(c)\n    ha = __build_list(a)\n    hb = __build_list(b)\n    if ha is None:\n        ha = common\n    else:\n        t = ha\n        while t.next:\n            t = t.next\n        t.next = common\n    if hb is None:\n        hb = common\n    else:\n        t = hb\n        while t.next:\n            t = t.next\n        t.next = common\n    return ha, hb\ndef __ser_list(h):\n    out, seen = [], set()\n    while h and id(h) not in seen and len(out) < 1000:\n        seen.add(id(h))\n        out.append(h.val)\n        h = h.next\n    return json.dumps(out)`
      : '',
    usesDListNode
      ? `class Node:\n    def __init__(self, val=0, prev=None, next=None):\n        self.val = val\n        self.prev = prev\n        self.next = next\ndef __build_dlist(a):\n    d = Node(0)\n    t = d\n    for x in a:\n        n = Node(x, t, None)\n        t.next = n\n        t = n\n    if d.next:\n        d.next.prev = None\n    return d.next\ndef __ser_dlist(h):\n    out, seen = [], set()\n    while h and id(h) not in seen and len(out) < 1000:\n        seen.add(id(h))\n        out.append(h.val)\n        h = h.next\n    return json.dumps(out)`
      : '',
    usesRandomNode
      ? `class Node:\n    def __init__(self, val=0, next=None, random=None):\n        self.val = val\n        self.next = next\n        self.random = random\ndef __build_rlist(a):\n    d = Node(0)\n    t = d\n    for x in a:\n        t.next = Node(x)\n        t = t.next\n    return d.next\ndef __ser_rlist(h):\n    out, seen = [], set()\n    while h and id(h) not in seen and len(out) < 1000:\n        seen.add(id(h))\n        out.append(h.val)\n        h = h.next\n    return json.dumps(out)`
      : '',
    usesTreeNode
      ? `class TreeNode:\n    def __init__(self, val=0, left=None, right=None):\n        self.val = val\n        self.left = left\n        self.right = right\ndef __build_tree(toks):\n    if not toks or toks[0] == 'null':\n        return None\n    root = TreeNode(int(toks[0]))\n    q = collections.deque([root])\n    idx = 1\n    while q and idx < len(toks):\n        cur = q.popleft()\n        if idx < len(toks) and toks[idx] != 'null':\n            cur.left = TreeNode(int(toks[idx]))\n            q.append(cur.left)\n        idx += 1\n        if idx < len(toks) and toks[idx] != 'null':\n            cur.right = TreeNode(int(toks[idx]))\n            q.append(cur.right)\n        idx += 1\n    return root\ndef __ser_tree(root):\n    if not root:\n        return '[]'\n    out, q = [], collections.deque([root])\n    while q:\n        cur = q.popleft()\n        if cur:\n            out.append(cur.val)\n            q.append(cur.left)\n            q.append(cur.right)\n        else:\n            out.append(None)\n    while out and out[-1] is None:\n        out.pop()\n    return json.dumps(out)`
      : '',
  ]
    .filter(Boolean)
    .join('\n');

  const reads =
    sig.inputMode === 'intersecting-lists' && sig.params.length === 2
      ? `__va = list(map(int, __next_line().split()))[1:]\n    __vb = list(map(int, __next_line().split()))[1:]\n    __vc = list(map(int, __next_line().split()))[1:]\n    __p0, __p1 = __build_intersecting_lists(__va, __vb, __vc)`
      : sig.params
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
              case 'double[]':
                return `__p${i} = list(map(float, __next_line().split()))[1:]`;
              case 'ListNode':
                return `__p${i} = __build_list(list(map(int, __next_line().split()))[1:])`;
              case 'CyclicListNode':
                return `__pos${i} = int(__next_line()); __p${i} = __build_cyclic_list(__pos${i}, list(map(int, __next_line().split()))[1:])`;
              case 'DListNode':
                return `__p${i} = __build_dlist(list(map(int, __next_line().split()))[1:])`;
              case 'RandomNode':
                return `__p${i} = __build_rlist(list(map(int, __next_line().split()))[1:])`;
              case 'TreeNode':
                return `__p${i} = __build_tree(__next_line().split()[1:])`;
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
  let execAndOut = `__res = ${call}\n    `;
  if (sig.returnType === 'void') {
    const idx = sig.inPlaceParamIndex ?? 0;
    const pType = sig.params[idx]?.type;
    const targetVar = `__p${idx}`;
    if (pType === 'TreeNode') execAndOut = `${call}\n    print(__ser_tree(${targetVar}))`;
    else if (pType === 'ListNode') execAndOut = `${call}\n    print(__ser_list(${targetVar}))`;
    else execAndOut = `${call}\n    print(json.dumps(${targetVar}))`;
  } else {
    let outExpr = `print(__res)`;
    if (sig.returnType === 'bool') outExpr = `print('true' if __res else 'false')`;
    else if (
      sig.returnType === 'int[]' ||
      sig.returnType === 'long[]' ||
      sig.returnType === 'double[]' ||
      sig.returnType === 'string[]' ||
      sig.returnType === 'int[][]'
    ) {
      outExpr = `print(json.dumps(__res))`;
    } else if (sig.returnType === 'ListNode') {
      outExpr =
        sig.inputMode === 'intersecting-lists'
          ? `print(__res.val if __res else 'null')`
          : `print(__ser_list(__res))`;
    } else if (sig.returnType === 'DListNode') {
      outExpr = `print(__ser_dlist(__res))`;
    } else if (sig.returnType === 'RandomNode') {
      outExpr = `print(__ser_rlist(__res))`;
    } else if (sig.returnType === 'TreeNode') {
      outExpr = `print(__ser_tree(__res))`;
    }
    execAndOut += outExpr;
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
    ${execAndOut}
`;
}

function buildJavaHarness(sig: ProblemSignature, userCode: string): string {
  const usesListNode =
    sig.params.some((p) => p.type === 'ListNode' || p.type === 'CyclicListNode') ||
    sig.returnType === 'ListNode' ||
    sig.returnType === 'CyclicListNode';
  const usesDListNode =
    sig.params.some((p) => p.type === 'DListNode') || sig.returnType === 'DListNode';
  const usesRandomNode =
    sig.params.some((p) => p.type === 'RandomNode') || sig.returnType === 'RandomNode';
  const usesTreeNode = sig.params.some((p) => p.type === 'TreeNode') || sig.returnType === 'TreeNode';

  const defs = [
    usesListNode
      ? `class ListNode { int val; ListNode next; ListNode(int x) { val = x; } }`
      : '',
    usesDListNode
      ? `class Node { int val; Node prev, next; Node(int x) { val = x; } }`
      : '',
    usesRandomNode
      ? `class Node { int val; Node next, random; Node(int x) { val = x; } }`
      : '',
    usesTreeNode
      ? `class TreeNode { int val; TreeNode left, right; TreeNode(int x) { val = x; } }`
      : '',
  ]
    .filter(Boolean)
    .join('\n');

  const reads =
    sig.inputMode === 'intersecting-lists' && sig.params.length === 2
      ? `int[] __va = __readIntArr(sc); int[] __vb = __readIntArr(sc); int[] __vc = __readIntArr(sc);\n        ListNode[] __pair = __buildIntersectingLists(__va, __vb, __vc);\n        ListNode __p0 = __pair[0]; ListNode __p1 = __pair[1];`
      : sig.params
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
              case 'int[][]':
                return `int __r${i} = Integer.parseInt(sc.nextLine().trim()); int[][] __p${i} = new int[__r${i}][]; for (int j=0;j<__r${i};j++) __p${i}[j]=__readIntArr(sc);`;
              case 'string[]':
                return `int __c${i} = Integer.parseInt(sc.nextLine().trim()); String[] __p${i} = new String[__c${i}]; for (int j=0;j<__c${i};j++) __p${i}[j]=sc.nextLine();`;
              case 'ListNode':
                return `ListNode __p${i} = __buildList(__readIntArr(sc));`;
              case 'CyclicListNode':
                return `int __pos${i} = Integer.parseInt(sc.nextLine().trim()); ListNode __p${i} = __buildCyclicList(__pos${i}, __readIntArr(sc));`;
              case 'DListNode':
                return `Node __p${i} = __buildDList(__readIntArr(sc));`;
              case 'RandomNode':
                return `Node __p${i} = __buildRandomList(__readIntArr(sc));`;
              case 'TreeNode':
                return `TreeNode __p${i} = __buildTreeFromTokens(sc);`;
              default:
                return `int[] __p${i} = new int[0];`;
            }
          })
          .join('\n        ');

  const call = `new Solution().${sig.functionName}(${sig.params.map((_, i) => `__p${i}`).join(', ')})`;
  let printCode = `System.out.print(${call});`;
  if (sig.returnType === 'void') {
    const idx = sig.inPlaceParamIndex ?? 0;
    const pType = sig.params[idx]?.type;
    const targetVar = `__p${idx}`;
    if (pType === 'int[]') printCode = `${call}; System.out.print(Arrays.toString(${targetVar}));`;
    else if (pType === 'int[][]') printCode = `${call}; System.out.print(Arrays.deepToString(${targetVar}));`;
    else if (pType === 'TreeNode') printCode = `${call}; __printTree(${targetVar});`;
    else if (pType === 'ListNode') printCode = `${call}; __printList(${targetVar});`;
    else printCode = `${call};`;
  } else if (sig.returnType === 'int[]' || sig.returnType === 'long[]' || sig.returnType === 'double[]') {
    printCode = `System.out.print(Arrays.toString(${call}));`;
  } else if (sig.returnType === 'int[][]') {
    printCode = `System.out.print(Arrays.deepToString(${call}));`;
  } else if (sig.returnType === 'ListNode') {
    printCode =
      sig.inputMode === 'intersecting-lists'
        ? `ListNode __res = ${call}; System.out.print(__res != null ? String.valueOf(__res.val) : "null");`
        : `__printList(${call});`;
  } else if (sig.returnType === 'DListNode') {
    printCode = `__printDList(${call});`;
  } else if (sig.returnType === 'RandomNode') {
    printCode = `__printRandomList(${call});`;
  } else if (sig.returnType === 'TreeNode') {
    printCode = `__printTree(${call});`;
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
    static ListNode __buildCyclicList(int pos, int[] a) {
        if (a.length == 0) return null;
        ListNode[] nodes = new ListNode[a.length];
        for (int i = 0; i < a.length; i++) nodes[i] = new ListNode(a[i]);
        for (int i = 0; i + 1 < a.length; i++) nodes[i].next = nodes[i + 1];
        if (pos >= 0 && pos < a.length) nodes[a.length - 1].next = nodes[pos];
        return nodes[0];
    }
    static ListNode[] __buildIntersectingLists(int[] a, int[] b, int[] c) {
        ListNode common = __buildList(c);
        ListNode ha = __buildList(a), hb = __buildList(b);
        if (ha == null) ha = common; else { ListNode t = ha; while (t.next != null) t = t.next; t.next = common; }
        if (hb == null) hb = common; else { ListNode t = hb; while (t.next != null) t = t.next; t.next = common; }
        return new ListNode[]{ha, hb};
    }
    static void __printList(ListNode h) {
        StringBuilder sb = new StringBuilder("[");
        Set<ListNode> seen = Collections.newSetFromMap(new IdentityHashMap<>());
        while (h != null && seen.add(h) && seen.size() < 1000) {
            if (sb.length() > 1) sb.append(", ");
            sb.append(h.val);
            h = h.next;
        }
        sb.append("]");
        System.out.print(sb.toString());
    }`
        : ''
    }
    ${
      usesDListNode
        ? `static Node __buildDList(int[] a) {
        Node d = new Node(0), t = d;
        for (int x : a) { Node n = new Node(x); t.next = n; n.prev = t; t = n; }
        if (d.next != null) d.next.prev = null;
        return d.next;
    }
    static void __printDList(Node h) {
        StringBuilder sb = new StringBuilder("[");
        Set<Node> seen = Collections.newSetFromMap(new IdentityHashMap<>());
        while (h != null && seen.add(h) && seen.size() < 1000) {
            if (sb.length() > 1) sb.append(", ");
            sb.append(h.val);
            h = h.next;
        }
        sb.append("]");
        System.out.print(sb.toString());
    }`
        : ''
    }
    ${
      usesRandomNode
        ? `static Node __buildRandomList(int[] a) {
        Node d = new Node(0), t = d;
        for (int x : a) { t.next = new Node(x); t = t.next; }
        return d.next;
    }
    static void __printRandomList(Node h) {
        StringBuilder sb = new StringBuilder("[");
        Set<Node> seen = Collections.newSetFromMap(new IdentityHashMap<>());
        while (h != null && seen.add(h) && seen.size() < 1000) {
            if (sb.length() > 1) sb.append(", ");
            sb.append(h.val);
            h = h.next;
        }
        sb.append("]");
        System.out.print(sb.toString());
    }`
        : ''
    }
    ${
      usesTreeNode
        ? `static TreeNode __buildTreeFromTokens(Scanner sc) {
        if (!sc.hasNextLine()) return null;
        String[] parts = sc.nextLine().trim().split("\\\\s+");
        if (parts.length == 0 || parts[0].isEmpty()) return null;
        int n = Integer.parseInt(parts[0]);
        if (n == 0 || parts.length < 2 || parts[1].equals("null")) return null;
        TreeNode root = new TreeNode(Integer.parseInt(parts[1]));
        Queue<TreeNode> q = new LinkedList<>();
        q.add(root);
        int idx = 2;
        while (!q.isEmpty() && idx <= n) {
            TreeNode cur = q.poll();
            if (idx <= n && !parts[idx].equals("null")) { cur.left = new TreeNode(Integer.parseInt(parts[idx])); q.add(cur.left); }
            idx++;
            if (idx <= n && !parts[idx].equals("null")) { cur.right = new TreeNode(Integer.parseInt(parts[idx])); q.add(cur.right); }
            idx++;
        }
        return root;
    }
    static void __printTree(TreeNode root) {
        if (root == null) { System.out.print("[]"); return; }
        List<String> out = new ArrayList<>();
        Queue<TreeNode> q = new LinkedList<>();
        q.add(root);
        while (!q.isEmpty()) {
            TreeNode cur = q.poll();
            if (cur != null) { out.add(String.valueOf(cur.val)); q.add(cur.left); q.add(cur.right); }
            else out.add("null");
        }
        while (!out.isEmpty() && out.get(out.size() - 1).equals("null")) out.remove(out.size() - 1);
        System.out.print("[" + String.join(", ", out) + "]");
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

  if (comparator === 'unordered-nested-int-array') {
    try {
      const pa = JSON.parse(a) as number[][];
      const pe = JSON.parse(e) as number[][];
      if (Array.isArray(pa) && Array.isArray(pe) && pa.length === pe.length) {
        const canonical = (arr: number[][]) =>
          arr.map((sub) => [...sub].sort((x, y) => x - y).join(',')).sort();
        const ca = canonical(pa);
        const ce = canonical(pe);
        return ca.every((v, i) => v === ce[i]);
      }
    } catch {
      // fall through
    }
  }

  if (comparator === 'unordered-string-array') {
    try {
      const pa = JSON.parse(a) as string[];
      const pe = JSON.parse(e) as string[];
      if (Array.isArray(pa) && Array.isArray(pe) && pa.length === pe.length) {
        const sa = [...pa].sort();
        const se = [...pe].sort();
        return sa.every((v, i) => v === se[i]);
      }
    } catch {
      // fall through
    }
  }

  // Handle "[1, 2, 3]" vs "1 2 3"
  if (
    aNums &&
    eNums &&
    aNums.length === eNums.length &&
    aNums.length > 0 &&
    !a.includes('[[') &&
    !e.includes('[[')
  ) {
    return aNums.every((v, i) => Number(v) === Number(eNums[i]));
  }

  return false;
}
