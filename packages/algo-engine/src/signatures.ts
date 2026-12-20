import type {
  AlgorithmDefinition,
  ParamType,
  ProblemSignature,
  ReturnType,
  SignatureParam,
} from './types';
import type { SupportedLanguageId } from './languages';

export const PROBLEM_SIGNATURES: Record<string, ProblemSignature> = {
  'count-digits': {
    functionName: 'countDigits',
    params: [{ name: 'n', type: 'int' }],
    returnType: 'int',
  },
  'reverse-integer': {
    functionName: 'reverseInteger',
    params: [{ name: 'n', type: 'int' }],
    returnType: 'int',
  },
  'palindrome-number': {
    functionName: 'isPalindrome',
    params: [{ name: 'n', type: 'int' }],
    returnType: 'bool',
  },
  'gcd-euclidean': {
    functionName: 'gcd',
    params: [{ name: 'a', type: 'int' }, { name: 'b', type: 'int' }],
    returnType: 'int',
  },
  'lcm-euclidean': {
    functionName: 'lcm',
    params: [{ name: 'a', type: 'int' }, { name: 'b', type: 'int' }],
    returnType: 'long',
  },
  'armstrong-number': {
    functionName: 'isArmstrong',
    params: [{ name: 'n', type: 'int' }],
    returnType: 'bool',
  },
  'print-all-divisors': {
    functionName: 'getDivisors',
    params: [{ name: 'n', type: 'int' }],
    returnType: 'int[]',
  },
  'check-prime-sqrt': {
    functionName: 'isPrime',
    params: [{ name: 'n', type: 'int' }],
    returnType: 'bool',
  },
  'sieve-eratosthenes': {
    functionName: 'countPrimes',
    params: [{ name: 'n', type: 'int' }],
    returnType: 'int',
  },
  'binary-exponentiation': {
    functionName: 'myPow',
    params: [{ name: 'base', type: 'long' }, { name: 'exp', type: 'long' }],
    returnType: 'long',
  },
  'two-sum': {
    functionName: 'twoSum',
    params: [{ name: 'nums', type: 'int[]' }, { name: 'target', type: 'int' }],
    returnType: 'int[]',
    outputComparator: 'unordered-int-array',
  },
  'three-sum': {
    functionName: 'threeSum',
    params: [{ name: 'nums', type: 'int[]' }],
    returnType: 'int[][]',
  },
  'binary-search': {
    functionName: 'search',
    params: [{ name: 'nums', type: 'int[]' }, { name: 'target', type: 'int' }],
    returnType: 'int',
  },
  'koko-eating-bananas': {
    functionName: 'minEatingSpeed',
    params: [{ name: 'piles', type: 'int[]' }, { name: 'h', type: 'int' }],
    returnType: 'int',
  },
  'aggressive-cows': {
    functionName: 'aggressiveCows',
    params: [{ name: 'stalls', type: 'int[]' }, { name: 'cows', type: 'int' }],
    returnType: 'int',
  },
  'book-allocation': {
    functionName: 'allocateBooks',
    params: [{ name: 'pages', type: 'int[]' }, { name: 'students', type: 'int' }],
    returnType: 'int',
  },
  'shipping-capacity': {
    functionName: 'shipWithinDays',
    params: [{ name: 'weights', type: 'int[]' }, { name: 'days', type: 'int' }],
    returnType: 'int',
  },
  'min-days-bouquets': {
    functionName: 'minDays',
    params: [
      { name: 'bloomDay', type: 'int[]' },
      { name: 'm', type: 'int' },
      { name: 'k', type: 'int' },
    ],
    returnType: 'int',
  },
  'smallest-divisor': {
    functionName: 'smallestDivisor',
    params: [{ name: 'nums', type: 'int[]' }, { name: 'threshold', type: 'int' }],
    returnType: 'int',
  },
  'minimize-max-gas-station': {
    functionName: 'minmaxGasDist',
    params: [{ name: 'stations', type: 'int[]' }, { name: 'k', type: 'int' }],
    returnType: 'double',
    outputComparator: 'float-1e-4',
  },
  'gas-station-circuit': {
    functionName: 'canCompleteCircuit',
    params: [{ name: 'gas', type: 'int[]' }, { name: 'cost', type: 'int[]' }],
    returnType: 'int',
  },
  'reverse-linked-list': {
    functionName: 'reverseList',
    params: [{ name: 'head', type: 'ListNode' }],
    returnType: 'ListNode',
  },
  'middle-linked-list': {
    functionName: 'middleNode',
    params: [{ name: 'head', type: 'ListNode' }],
    returnType: 'int',
  },
  'linked-list-cycle': {
    functionName: 'hasCycle',
    params: [{ name: 'head', type: 'ListNode' }],
    returnType: 'bool',
  },
  'palindrome-linked-list': {
    functionName: 'isPalindrome',
    params: [{ name: 'head', type: 'ListNode' }],
    returnType: 'bool',
  },
  'odd-even-linked-list': {
    functionName: 'oddEvenList',
    params: [{ name: 'head', type: 'ListNode' }],
    returnType: 'ListNode',
  },
  'n-queens': {
    functionName: 'solveNQueens',
    params: [{ name: 'n', type: 'int' }],
    returnType: 'int[]',
  },
  'fibonacci': {
    functionName: 'fib',
    params: [{ name: 'n', type: 'int' }],
    returnType: 'int',
  },
  'climbing-stairs': {
    functionName: 'climbStairs',
    params: [{ name: 'n', type: 'int' }],
    returnType: 'int',
  },
  'knapsack-01': {
    functionName: 'knapsack',
    params: [
      { name: 'weights', type: 'int[]' },
      { name: 'values', type: 'int[]' },
      { name: 'capacity', type: 'int' },
    ],
    returnType: 'int',
  },
  'lcs': {
    functionName: 'longestCommonSubsequence',
    params: [{ name: 'text1', type: 'string' }, { name: 'text2', type: 'string' }],
    returnType: 'int',
  },
  'valid-palindrome': {
    functionName: 'isPalindrome',
    params: [{ name: 's', type: 'string' }],
    returnType: 'bool',
  },
  'valid-anagram': {
    functionName: 'isAnagram',
    params: [{ name: 's', type: 'string' }, { name: 't', type: 'string' }],
    returnType: 'bool',
  },
  'valid-parentheses': {
    functionName: 'isValid',
    params: [{ name: 's', type: 'string' }],
    returnType: 'bool',
  },
  'bt-level-order': {
    functionName: 'levelOrder',
    params: [{ name: 'root', type: 'TreeNode' }],
    returnType: 'int[][]',
  },
  'bt-inorder-traversal': {
    functionName: 'inorderTraversal',
    params: [{ name: 'root', type: 'TreeNode' }],
    returnType: 'int[]',
  },
  'validate-bst': {
    functionName: 'isValidBST',
    params: [{ name: 'root', type: 'TreeNode' }],
    returnType: 'bool',
  },
  'bst-search': {
    functionName: 'searchBST',
    params: [{ name: 'root', type: 'TreeNode' }, { name: 'val', type: 'int' }],
    returnType: 'bool',
  },
  'graph-bfs': {
    functionName: 'bfsTraversal',
    params: [{ name: 'n', type: 'int' }, { name: 'edges', type: 'int[][]' }, { name: 'start', type: 'int' }],
    returnType: 'int[]',
  },
  'graph-dfs': {
    functionName: 'dfsTraversal',
    params: [{ name: 'n', type: 'int' }, { name: 'edges', type: 'int[][]' }, { name: 'start', type: 'int' }],
    returnType: 'int[]',
  },
  'dijkstra-shortest-path': {
    functionName: 'shortestPath',
    params: [{ name: 'n', type: 'int' }, { name: 'edges', type: 'int[][]' }, { name: 'src', type: 'int' }],
    returnType: 'int[]',
  },
  'implement-trie-prefix-tree': {
    functionName: 'searchWordsInTrie',
    params: [{ name: 'words', type: 'string[]' }, { name: 'query', type: 'string' }],
    returnType: 'bool',
  },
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
    case 'string': return isParam ? 'string' : 'string';
    case 'int[]': return isParam ? 'vector<int>&' : 'vector<int>';
    case 'long[]': return isParam ? 'vector<long long>&' : 'vector<long long>';
    case 'string[]': return isParam ? 'vector<string>&' : 'vector<string>';
    case 'int[][]': return isParam ? 'vector<vector<int>>&' : 'vector<vector<int>>';
    case 'string[][]': return isParam ? 'vector<vector<string>>&' : 'vector<vector<string>>';
    case 'ListNode': return 'ListNode*';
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
    case 'string[]': return 'list[str]';
    case 'int[][]': return 'list[list[int]]';
    case 'string[][]': return 'list[list[str]]';
    case 'ListNode': return 'Optional[ListNode]';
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
    case 'string[]': return 'String[]';
    case 'int[][]': return 'int[][]';
    case 'string[][]': return 'String[][]';
    case 'ListNode': return 'ListNode';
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
    case 'long[]': return 'number[]';
    case 'string[]': return 'string[]';
    case 'int[][]': return 'number[][]';
    case 'string[][]': return 'string[][]';
    case 'ListNode': return 'ListNode | null';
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
    case 'string[]': return '[]string';
    case 'int[][]': return '[][]int';
    case 'string[][]': return '[][]string';
    case 'ListNode': return '*ListNode';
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
    case 'string[]': return 'Vec<String>';
    case 'int[][]': return 'Vec<Vec<i32>>';
    case 'string[][]': return 'Vec<Vec<String>>';
    case 'ListNode': return 'Option<Box<ListNode>>';
    case 'TreeNode': return 'Option<Rc<RefCell<TreeNode>>>';
    case 'void': return '()';
  }
}

function defaultReturnExpr(t: ReturnType, lang: SupportedLanguageId): string {
  if (t === 'void') return '';
  if (lang === 'python') return 'pass';
  switch (t) {
    case 'int':
    case 'long': return lang === 'java' || lang === 'csharp' || lang === 'c' || lang === 'cpp' || lang === 'go' || lang === 'rust' ? '0' : '0';
    case 'double': return '0.0';
    case 'bool': return 'false';
    case 'string': return lang === 'rust' ? 'String::new()' : '""';
    case 'int[]':
    case 'long[]':
    case 'string[]':
    case 'int[][]':
    case 'string[][]':
      if (lang === 'cpp') return '{}';
      if (lang === 'java') return t === 'string[]' ? 'new String[0]' : t === 'int[][]' ? 'new int[0][]' : 'new int[0]';
      if (lang === 'csharp') return t === 'string[]' ? 'Array.Empty<string>()' : t === 'int[][]' ? 'Array.Empty<int[]>()' : 'Array.Empty<int>()';
      if (lang === 'go') return 'nil';
      if (lang === 'rust') return 'vec![]';
      if (lang === 'c') return 'NULL';
      return '[]';
    case 'ListNode':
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
  const usesListNode = sig.params.some((p) => p.type === 'ListNode') || sig.returnType === 'ListNode';
  const usesTreeNode = sig.params.some((p) => p.type === 'TreeNode') || sig.returnType === 'TreeNode';

  if (lang === 'cpp') {
    const structHint = usesListNode
      ? `/**\n * Definition for singly-linked list:\n * struct ListNode {\n *     int val;\n *     ListNode *next;\n *     ListNode(int x) : val(x), next(nullptr) {}\n * };\n */\n`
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
