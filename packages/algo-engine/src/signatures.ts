import type {
  AlgorithmDefinition,
  ParamType,
  ProblemSignature,
  ReturnType,
  SignatureParam,
} from './types';
import type { SupportedLanguageId } from './languages';
import { ALL_PROBLEM_CONTRACTS } from './contracts';

export const PROBLEM_SIGNATURES: Record<string, ProblemSignature> = {
  ...ALL_PROBLEM_CONTRACTS,
};

function toCamelCase(slug: string): string {
  return slug
    .split(/[^a-zA-Z0-9]+/)
    .filter(Boolean)
    .map((part, idx) =>
      idx === 0 ? part.toLowerCase() : part.charAt(0).toUpperCase() + part.slice(1).toLowerCase()
    )
    .join('');
}

function inferReturnType(algo: AlgorithmDefinition): ReturnType {
  const expected = algo.sampleTestCases?.[0]?.expectedOutput?.trim() ?? '';
  if (expected === 'true' || expected === 'false') return 'bool';
  if (/^-?\d+\.\d+$/.test(expected)) return 'double';
  if (/^-?\d+$/.test(expected)) return 'int';
  if (expected.startsWith('[[') || /\[\d+\]\s+\[\d+/.test(expected)) return 'int[][]';
  if (expected.startsWith('[') || /^-?\d+(\s+-?\d+)+$/.test(expected)) return 'int[]';
  if (algo.topic === 'sorting') return 'int[]';
  if (expected.length > 0 && /[a-zA-Z]/.test(expected)) return 'string';
  return 'int';
}

function inferParams(algo: AlgorithmDefinition): SignatureParam[] {
  if (algo.topic === 'linked-lists' && algo.inputFields.length === 1 && algo.inputFields[0]?.key === 'values') {
    return [{ name: 'head', type: 'ListNode' }];
  }
  if (algo.topic === 'trees-bst' &&
      algo.inputFields.length === 1 && algo.inputFields[0]?.type === 'number-array') {
    return [{ name: 'root', type: 'TreeNode' }];
  }
  if (algo.inputFields.length === 0) {
    return [{ name: 'nums', type: 'int[]' }];
  }
  return algo.inputFields.map((f) => {
    let type: ParamType = 'int[]';
    if (f.type === 'number') type = 'int';
    else if (f.type === 'text') type = 'string';
    else if (f.type === 'number-array') type = 'int[]';
    return { name: f.key, type };
  });
}

export function getProblemSignature(algo: AlgorithmDefinition): ProblemSignature {
  if (algo.signature) return algo.signature;
  if (PROBLEM_SIGNATURES[algo.id]) return PROBLEM_SIGNATURES[algo.id]!;
  return {
    functionName: toCamelCase(algo.id) || 'solve',
    params: inferParams(algo),
    returnType: inferReturnType(algo),
  };
}

function cppType(t: ReturnType, isParam = false): string {
  switch (t) {
    case 'int': return 'int';
    case 'long': return 'long long';
    case 'double': return 'double';
    case 'bool': return 'bool';
    case 'string': return 'string';
    case 'int[]': return isParam ? 'vector<int>&' : 'vector<int>';
    case 'long[]': return isParam ? 'vector<long long>&' : 'vector<long long>';
    case 'double[]': return isParam ? 'vector<double>&' : 'vector<double>';
    case 'string[]': return isParam ? 'vector<string>&' : 'vector<string>';
    case 'int[][]': return isParam ? 'vector<vector<int>>&' : 'vector<vector<int>>';
    case 'char[][]': return isParam ? 'vector<vector<char>>&' : 'vector<vector<char>>';
    case 'string[][]': return isParam ? 'vector<vector<string>>&' : 'vector<vector<string>>';
    case 'ListNode':
    case 'CyclicListNode': return 'ListNode*';
    case 'DListNode':
    case 'RandomNode': return 'Node*';
    case 'TreeNode': return 'TreeNode*';
    case 'void': return 'void';
  }
}

function pyType(t: ReturnType): string {
  switch (t) {
    case 'int':
    case 'long': return 'int';
    case 'double': return 'float';
    case 'bool': return 'bool';
    case 'string': return 'str';
    case 'int[]':
    case 'long[]': return 'list[int]';
    case 'double[]': return 'list[float]';
    case 'string[]': return 'list[str]';
    case 'int[][]': return 'list[list[int]]';
    case 'char[][]':
    case 'string[][]': return 'list[list[str]]';
    case 'ListNode':
    case 'CyclicListNode': return 'Optional[ListNode]';
    case 'DListNode':
    case 'RandomNode': return 'Optional[Node]';
    case 'TreeNode': return 'Optional[TreeNode]';
    case 'void': return 'None';
  }
}

function javaType(t: ReturnType): string {
  switch (t) {
    case 'int': return 'int';
    case 'long': return 'long';
    case 'double': return 'double';
    case 'bool': return 'boolean';
    case 'string': return 'String';
    case 'int[]': return 'int[]';
    case 'long[]': return 'long[]';
    case 'double[]': return 'double[]';
    case 'string[]': return 'String[]';
    case 'int[][]': return 'int[][]';
    case 'char[][]': return 'char[][]';
    case 'string[][]': return 'String[][]';
    case 'ListNode':
    case 'CyclicListNode': return 'ListNode';
    case 'DListNode':
    case 'RandomNode': return 'Node';
    case 'TreeNode': return 'TreeNode';
    case 'void': return 'void';
  }
}

function tsType(t: ReturnType): string {
  switch (t) {
    case 'int':
    case 'long':
    case 'double': return 'number';
    case 'bool': return 'boolean';
    case 'string': return 'string';
    case 'int[]':
    case 'long[]':
    case 'double[]': return 'number[]';
    case 'string[]': return 'string[]';
    case 'int[][]': return 'number[][]';
    case 'char[][]':
    case 'string[][]': return 'string[][]';
    case 'ListNode':
    case 'CyclicListNode': return 'ListNode | null';
    case 'DListNode':
    case 'RandomNode': return 'Node | null';
    case 'TreeNode': return 'TreeNode | null';
    case 'void': return 'void';
  }
}

function goType(t: ReturnType): string {
  switch (t) {
    case 'int': return 'int';
    case 'long': return 'int64';
    case 'double': return 'float64';
    case 'bool': return 'bool';
    case 'string': return 'string';
    case 'int[]': return '[]int';
    case 'long[]': return '[]int64';
    case 'double[]': return '[]float64';
    case 'string[]': return '[]string';
    case 'int[][]': return '[][]int';
    case 'char[][]': return '[][]byte';
    case 'string[][]': return '[][]string';
    case 'ListNode':
    case 'CyclicListNode': return '*ListNode';
    case 'DListNode':
    case 'RandomNode': return '*Node';
    case 'TreeNode': return '*TreeNode';
    case 'void': return '';
  }
}

function rustType(t: ReturnType): string {
  switch (t) {
    case 'int': return 'i32';
    case 'long': return 'i64';
    case 'double': return 'f64';
    case 'bool': return 'bool';
    case 'string': return 'String';
    case 'int[]': return 'Vec<i32>';
    case 'long[]': return 'Vec<i64>';
    case 'double[]': return 'Vec<f64>';
    case 'string[]': return 'Vec<String>';
    case 'int[][]': return 'Vec<Vec<i32>>';
    case 'char[][]': return 'Vec<Vec<char>>';
    case 'string[][]': return 'Vec<Vec<String>>';
    case 'ListNode':
    case 'CyclicListNode': return 'Option<Box<ListNode>>';
    case 'DListNode':
    case 'RandomNode': return 'Option<Box<Node>>';
    case 'TreeNode': return 'Option<Rc<RefCell<TreeNode>>>';
    case 'void': return '()';
  }
}

function defaultReturnExpr(t: ReturnType, lang: SupportedLanguageId): string {
  if (t === 'void') return '';
  if (lang === 'python') return 'pass';
  switch (t) {
    case 'int':
    case 'long': return '0';
    case 'double': return '0.0';
    case 'bool': return 'false';
    case 'string': return lang === 'rust' ? 'String::new()' : '""';
    case 'int[]':
    case 'long[]':
    case 'double[]':
    case 'string[]':
    case 'int[][]':
    case 'char[][]':
    case 'string[][]':
      if (lang === 'cpp') return '{}';
      if (lang === 'java') {
        if (t === 'string[]') return 'new String[0]';
        if (t === 'double[]') return 'new double[0]';
        if (t === 'char[][]') return 'new char[0][]';
        if (t === 'int[][]') return 'new int[0][]';
        return 'new int[0]';
      }
      if (lang === 'csharp') return t === 'string[]' ? 'Array.Empty<string>()' : t === 'int[][]' ? 'Array.Empty<int[]>()' : 'Array.Empty<int>()';
      if (lang === 'go') return 'nil';
      if (lang === 'rust') return 'vec![]';
      if (lang === 'c') return 'NULL';
      return '[]';
    case 'ListNode':
    case 'CyclicListNode':
    case 'DListNode':
    case 'RandomNode':
    case 'TreeNode':
      if (lang === 'cpp' || lang === 'c') return 'nullptr';
      if (lang === 'go') return 'nil';
      if (lang === 'rust') return 'None';
      return 'null';
  }
}

export function buildStarterTemplate(
  algo: AlgorithmDefinition,
  lang: SupportedLanguageId
): string {
  const sig = getProblemSignature(algo);
  const usesListNode =
    sig.params.some((p) => p.type === 'ListNode' || p.type === 'CyclicListNode') ||
    sig.returnType === 'ListNode' ||
    sig.returnType === 'CyclicListNode';
  const usesDListNode =
    sig.params.some((p) => p.type === 'DListNode') || sig.returnType === 'DListNode';
  const usesRandomNode =
    sig.params.some((p) => p.type === 'RandomNode') || sig.returnType === 'RandomNode';
  const usesTreeNode = sig.params.some((p) => p.type === 'TreeNode') || sig.returnType === 'TreeNode';

  if (lang === 'cpp') {
    const structHint = usesListNode
      ? `/**\n * Definition for singly-linked list:\n * struct ListNode {\n *     int val;\n *     ListNode *next;\n *     ListNode(int x) : val(x), next(nullptr) {}\n * };\n */\n`
      : usesDListNode
        ? `/**\n * Definition for doubly-linked list:\n * struct Node {\n *     int val;\n *     Node *prev;\n *     Node *next;\n *     Node(int x) : val(x), prev(nullptr), next(nullptr) {}\n * };\n */\n`
        : usesRandomNode
          ? `/**\n * Definition for a Node with random pointer:\n * struct Node {\n *     int val;\n *     Node *next;\n *     Node *random;\n *     Node(int x) : val(x), next(nullptr), random(nullptr) {}\n * };\n */\n`
          : usesTreeNode
            ? `/**\n * Definition for a binary tree node:\n * struct TreeNode {\n *     int val;\n *     TreeNode *left;\n *     TreeNode *right;\n *     TreeNode(int x) : val(x), left(nullptr), right(nullptr) {}\n * };\n */\n`
            : '';
    const params = sig.params.map((p) => `${cppType(p.type, true)} ${p.name}`).join(', ');
    const ret = cppType(sig.returnType, false);
    const body = sig.returnType === 'void' ? '        // Write your solution here' : `        // Write your solution here\n        return ${defaultReturnExpr(sig.returnType, 'cpp')};`;
    return `${structHint}class Solution {\npublic:\n    ${ret} ${sig.functionName}(${params}) {\n${body}\n    }\n};\n`;
  }

  if (lang === 'python') {
    const hint = usesListNode
      ? `# Definition for singly-linked list.\n# class ListNode:\n#     def __init__(self, val=0, next=None):\n#         self.val = val\n#         self.next = next\n`
      : usesDListNode
        ? `# Definition for doubly-linked list.\n# class Node:\n#     def __init__(self, val=0, prev=None, next=None):\n#         self.val = val\n#         self.prev = prev\n#         self.next = next\n`
        : usesRandomNode
          ? `# Definition for a Node with random pointer.\n# class Node:\n#     def __init__(self, val=0, next=None, random=None):\n#         self.val = val\n#         self.next = next\n#         self.random = random\n`
          : usesTreeNode
            ? `# Definition for a binary tree node.\n# class TreeNode:\n#     def __init__(self, val=0, left=None, right=None):\n#         self.val = val\n#         self.left = left\n#         self.right = right\n`
            : '';
    const params = sig.params.map((p) => `${p.name}: ${pyType(p.type)}`).join(', ');
    const ret = pyType(sig.returnType);
    return `${hint}class Solution:\n    def ${sig.functionName}(self${params ? `, ${params}` : ''}) -> ${ret}:\n        # Write your solution here\n        pass\n`;
  }

  if (lang === 'java') {
    const params = sig.params.map((p) => `${javaType(p.type)} ${p.name}`).join(', ');
    const ret = javaType(sig.returnType);
    const body = sig.returnType === 'void' ? '        // Write your solution here' : `        // Write your solution here\n        return ${defaultReturnExpr(sig.returnType, 'java')};`;
    return `class Solution {\n    public ${ret} ${sig.functionName}(${params}) {\n${body}\n    }\n}\n`;
  }

  if (lang === 'javascript') {
    const params = sig.params.map((p) => p.name).join(', ');
    return `/**\n * @return {${tsType(sig.returnType)}}\n */\nvar ${sig.functionName} = function(${params}) {\n    // Write your solution here\n    \n};\n`;
  }

  if (lang === 'typescript') {
    const params = sig.params.map((p) => `${p.name}: ${tsType(p.type)}`).join(', ');
    return `function ${sig.functionName}(${params}): ${tsType(sig.returnType)} {\n    // Write your solution here\n    \n};\n`;
  }

  if (lang === 'c') {
    const cParams: string[] = [];
    for (const p of sig.params) {
      if (p.type === 'int[]') {
        cParams.push(`int* ${p.name}`, `int ${p.name}Size`);
      } else if (p.type === 'string') {
        cParams.push(`char* ${p.name}`);
      } else if (p.type === 'long') {
        cParams.push(`long long ${p.name}`);
      } else if (p.type === 'double') {
        cParams.push(`double ${p.name}`);
      } else if (p.type === 'bool') {
        cParams.push(`bool ${p.name}`);
      } else {
        cParams.push(`int ${p.name}`);
      }
    }
    const returnsArray = sig.returnType === 'int[]';
    if (returnsArray) cParams.push('int* returnSize');
    const cRet = returnsArray ? 'int*' : sig.returnType === 'bool' ? 'bool' : sig.returnType === 'long' ? 'long long' : sig.returnType === 'double' ? 'double' : 'int';
    const body = returnsArray ? '    *returnSize = 0;\n    return NULL;' : `    return ${defaultReturnExpr(sig.returnType, 'c')};`;
    return `${cRet} ${sig.functionName}(${cParams.join(', ')}) {\n${body}\n}\n`;
  }

  if (lang === 'go') {
    const params = sig.params.map((p) => `${p.name} ${goType(p.type)}`).join(', ');
    const ret = goType(sig.returnType);
    return `func ${sig.functionName}(${params})${ret ? ` ${ret}` : ''} {\n\t// Write your solution here\n\t${sig.returnType === 'void' ? '' : `return ${defaultReturnExpr(sig.returnType, 'go')}`}\n}\n`;
  }

  if (lang === 'rust') {
    const params = sig.params.map((p) => `${p.name}: ${rustType(p.type)}`).join(', ');
    const ret = rustType(sig.returnType);
    return `impl Solution {\n    pub fn ${sig.functionName}(${params}) -> ${ret} {\n        // Write your solution here\n        ${defaultReturnExpr(sig.returnType, 'rust')}\n    }\n}\n`;
  }

  // csharp
  const csFn = sig.functionName.charAt(0).toUpperCase() + sig.functionName.slice(1);
  const csParams = sig.params.map((p) => `${javaType(p.type).replace('boolean', 'bool').replace('String', 'string')} ${p.name}`).join(', ');
  const csRet = javaType(sig.returnType).replace('boolean', 'bool').replace('String', 'string');
  return `public class Solution {\n    public ${csRet} ${csFn}(${csParams}) {\n        // Write your solution here\n        ${sig.returnType === 'void' ? '' : `return ${defaultReturnExpr(sig.returnType, 'csharp')};`}\n    }\n}\n`;
}

export type DraftCompatibilityStatus =
  | 'compatible'
  | 'auto-upgrade'
  | 'incompatible-user-code';

export interface DraftCompatibilityResult {
  status: DraftCompatibilityStatus;
  expectedSignatureLabel: string;
}

/**
 * Checks whether a saved draft matches the current problem contract.
 * Untouched legacy starter templates (containing only default placeholder bodies)
 * are marked `auto-upgrade`, while user-edited code with an old signature is
 * preserved and marked `incompatible-user-code`.
 */
export function detectDraftCompatibility(
  algo: AlgorithmDefinition,
  lang: SupportedLanguageId,
  savedCode: string
): DraftCompatibilityResult {
  const sig = getProblemSignature(algo);
  const expectedSignatureLabel = `${sig.returnType} ${sig.functionName}(${sig.params
    .map((p) => `${p.type} ${p.name}`)
    .join(', ')})`;

  const trimmed = savedCode.trim();
  if (!trimmed) {
    return { status: 'auto-upgrade', expectedSignatureLabel };
  }

  // Standalone programs (with main) are always allowed
  if (
    /\bint\s+main\s*\(/.test(trimmed) ||
    /if\s+__name__\s*==\s*['"]__main__['"]/.test(trimmed) ||
    /public\s+static\s+void\s+main\s*\(/.test(trimmed)
  ) {
    return { status: 'compatible', expectedSignatureLabel };
  }

  const fnRegex = new RegExp(`\\b${sig.functionName}\\s*\\(`);
  const hasCurrentFn = fnRegex.test(trimmed);

  // Also check if a ListNode/TreeNode problem still has an old vector<int>& nums / list[int] signature
  const usesNode = sig.params.some((p) =>
    ['ListNode', 'CyclicListNode', 'DListNode', 'RandomNode', 'TreeNode'].includes(p.type)
  );
  const hasOldVectorFallback =
    usesNode &&
    (trimmed.includes('vector<int>& nums') ||
      trimmed.includes('nums: list[int]') ||
      trimmed.includes('int[] nums'));

  if (hasCurrentFn && !hasOldVectorFallback) {
    return { status: 'compatible', expectedSignatureLabel };
  }

  // Detect untouched default placeholder template so we can safely auto-upgrade it
  const stripped = trimmed
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\/\/.*$/gm, '')
    .replace(/#.*$/gm, '')
    .replace(/\s+/g, ' ')
    .trim();

  const isUntouchedStarter =
    /return\s+(0|0\.0|false|""|\{\}|nullptr|null|new\s+\w+\[0\](?:\[\])?|vec!\[\]|None)\s*;?(?:\s*\})*\s*;?$/.test(
      stripped
    ) &&
    (trimmed.includes('// Write your solution here') ||
      trimmed.includes('# Write your solution here') ||
      stripped.length < 180);

  if (isUntouchedStarter || trimmed.endsWith('pass')) {
    return { status: 'auto-upgrade', expectedSignatureLabel };
  }

  return { status: 'incompatible-user-code', expectedSignatureLabel };
}
