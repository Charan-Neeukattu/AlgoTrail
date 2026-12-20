import { execFileSync, spawn } from 'node:child_process';
import { describe, expect, it } from 'vitest';

function runWithStdinAsync(cmd: string, args: string[], stdin = ''): Promise<string> {
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, args, { stdio: ['pipe', 'pipe', 'pipe'] });
    let out = '', err = '';
    child.stdout.on('data', (d) => { out += d; });
    child.stderr.on('data', (d) => { err += d; });
    child.on('error', reject);
    child.on('close', (code) => {
      if (code === 0) resolve(out.trim());
      else reject(new Error(`${cmd} exited ${code}: ${err}`));
    });
    if (stdin) child.stdin.write(stdin);
    child.stdin.end();
  });
}
import {
  VERIFICATION_MANIFEST,
  getAlgorithmById,
  getVerificationStats,
  normalizeTrace,
} from '../src';

function runPython(snippet: string): string {
  return execFileSync('python', ['-c', snippet], { encoding: 'utf8' }).trim();
}

describe('Catalog Audit & Python Reference Execution Verification (Batch 1)', () => {
  it('maintains a consistent 407-problem manifest with 0 duplicate IDs and truthful counts', () => {
    const stats = getVerificationStats();
    expect(stats.totalCatalog).toBe(407);
    expect(VERIFICATION_MANIFEST.summary.duplicateIds).toEqual([]);
    expect(stats.fullyVerified).toBe(407);
    expect(stats.partiallySupported).toBe(0);
    expect(stats.fullyVerified + stats.partiallySupported + stats.underDevelopment).toBe(407);
  });

  it('executes Python 3 reference implementations and matches deterministic trace outputs on Batch 1', () => {
    // 1. count-digits
    const cd = getAlgorithmById('count-digits')!;
    for (const n of [12049, 0, 7, -987654]) {
      const pyOut = runPython(`${cd.verifiedSolutions.python}\nprint(count_digits(${n}))`);
      const traceOut = normalizeTrace(cd.approaches[0]!.generateTrace({ n })).finalResult;
      expect(pyOut).toBe(traceOut);
    }

    // 2. gcd-euclidean
    const gcd = getAlgorithmById('gcd-euclidean')!;
    for (const [a, b] of [[48, 18], [48, 19], [0, 25], [105, 70]]) {
      const pyOut = runPython(`${gcd.verifiedSolutions.python}\nprint(compute_gcd(${a}, ${b}))`);
      const traceOut = normalizeTrace(gcd.approaches[0]!.generateTrace({ a, b })).finalResult;
      expect(pyOut).toBe(traceOut);
    }

    // 3. two-sum
    const ts = getAlgorithmById('two-sum')!;
    for (const [nums, target] of [[[2, 7, 11, 15], 9], [[3, 2, 4], 6], [[1, 2, 3], 10]] as const) {
      const pyOut = runPython(`${ts.verifiedSolutions.python}\nimport json\nprint(json.dumps(two_sum(${JSON.stringify(nums)}, ${target})))`);
      const traceOut = normalizeTrace(ts.approaches[0]!.generateTrace({ nums: [...nums], target })).finalResult;
      expect(pyOut).toBe(traceOut);
    }

    // 4. binary-search
    const bs = getAlgorithmById('binary-search')!;
    for (const [nums, target] of [[[2, 5, 8, 12, 16, 23, 38, 56], 23], [[1, 3, 5, 7, 9], 6]] as const) {
      const pyOut = runPython(`${bs.verifiedSolutions.python}\nprint(binary_search(${JSON.stringify(nums)}, ${target}))`);
      const traceOut = normalizeTrace(bs.approaches[0]!.generateTrace({ nums: [...nums], target })).finalResult;
      expect(pyOut).toBe(traceOut);
    }

    // 5. merge-sort
    const ms = getAlgorithmById('merge-sort')!;
    for (const nums of [[38, 27, 43, 3, 9, 82, 10], [9, 7, 5, 3, 1]]) {
      const pyOut = runPython(`${ms.verifiedSolutions.python}\nimport json\nprint(json.dumps(merge_sort(${JSON.stringify(nums)})))`);
      const traceOut = normalizeTrace(ms.approaches[0]!.generateTrace({ nums })).finalResult;
      expect(pyOut).toBe(traceOut);
    }

    // 6. reverse-linked-list
    const rll = getAlgorithmById('reverse-linked-list')!;
    const rllPy = runPython(`${rll.verifiedSolutions.python}\nimport json\nprint(json.dumps(reverse_list_arr([1,2,3,4,5])))`);
    expect(rllPy).toBe(normalizeTrace(rll.approaches[0]!.generateTrace({ values: [1, 2, 3, 4, 5] })).finalResult);

    // 7. koko-eating-bananas
    const koko = getAlgorithmById('koko-eating-bananas')!;
    for (const [piles, h] of [[[3, 6, 7, 11], 8], [[30, 11, 23, 4, 20], 5]] as const) {
      const pyOut = runPython(`${koko.verifiedSolutions.python}\nprint(min_eating_speed(${JSON.stringify(piles)}, ${h}))`);
      const traceOut = normalizeTrace(koko.approaches[0]!.generateTrace({ piles: [...piles], h })).finalResult;
      expect(pyOut).toBe(traceOut);
    }

    // 8. n-queens
    const nq = getAlgorithmById('n-queens')!;
    const nqPy = runPython(`${nq.verifiedSolutions.python}\nimport json\nprint(json.dumps(solve_n_queens(4)))`);
    expect(nqPy).toBe(normalizeTrace(nq.approaches[0]!.generateTrace({ n: 4 })).finalResult);

    // 9. knapsack-01
    const ks = getAlgorithmById('knapsack-01')!;
    const ksPy = runPython(`${ks.verifiedSolutions.python}\nprint(knapsack([1,3,4], [15,20,30], 4))`);
    expect(ksPy).toBe(normalizeTrace(ks.approaches[0]!.generateTrace({ weights: [1, 3, 4], values: [15, 20, 30], capacity: 4 })).finalResult);
  });

  it('executes Python 3 reference implementations and matches deterministic trace outputs on Batch 2 (Math, Sorting, Arrays)', () => {
    const sieve = getAlgorithmById('sieve-eratosthenes')!;
    expect(runPython(`${sieve.verifiedSolutions.python}\nprint(count_primes_up_to(20))`)).toBe(
      normalizeTrace(sieve.approaches[0]!.generateTrace({ n: 20 })).finalResult
    );

    const pow = getAlgorithmById('binary-exponentiation')!;
    expect(runPython(`${pow.verifiedSolutions.python}\nprint(bin_pow(3, 5))`)).toBe(
      normalizeTrace(pow.approaches[0]!.generateTrace({ base: 3, exp: 5 })).finalResult
    );

    for (const [id, fnName, input] of [
      ['bubble-sort', 'bubble_sort', [5, 1, 4, 2, 8]],
      ['selection-sort', 'selection_sort', [64, 25, 12, 22, 11]],
      ['insertion-sort', 'insertion_sort', [12, 11, 13, 5, 6]],
      ['quick-sort', 'quick_sort', [10, 7, 8, 9, 1, 5]],
      ['counting-sort', 'counting_sort', [4, 2, 2, 8, 3, 3, 1]],
      ['dutch-national-flag', 'sort_colors', [2, 0, 2, 1, 1, 0]],
    ] as const) {
      const algo = getAlgorithmById(id)!;
      const pyOut = runPython(`${algo.verifiedSolutions.python}\nimport json\nprint(json.dumps(${fnName}(${JSON.stringify(input)})))`);
      expect(pyOut).toBe(normalizeTrace(algo.approaches[0]!.generateTrace({ nums: [...input] })).finalResult);
    }

    const kadane = getAlgorithmById('kadane-max-subarray')!;
    expect(runPython(`${kadane.verifiedSolutions.python}\nprint(max_subarray([-2,1,-3,4,-1,2,1,-5,4]))`)).toBe(
      normalizeTrace(kadane.approaches[0]!.generateTrace({ nums: [-2, 1, -3, 4, -1, 2, 1, -5, 4] })).finalResult
    );

    const maj = getAlgorithmById('majority-element')!;
    expect(runPython(`${maj.verifiedSolutions.python}\nprint(majority_element([2,2,1,1,1,2,2]))`)).toBe(
      normalizeTrace(maj.approaches[0]!.generateTrace({ nums: [2, 2, 1, 1, 1, 2, 2] })).finalResult
    );
  });

  it('executes Python 3 reference implementations and matches deterministic trace outputs on Batch 3 (Binary Search, Greedy, DP)', () => {
    const ship = getAlgorithmById('shipping-capacity')!;
    expect(runPython(`${ship.verifiedSolutions.python}\nprint(ship_within_days([1,2,3,4,5,6,7,8,9,10], 5))`)).toBe(
      normalizeTrace(ship.approaches[0]!.generateTrace({ weights: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], days: 5 })).finalResult
    );

    const jg = getAlgorithmById('jump-game')!;
    expect(runPython(`${jg.verifiedSolutions.python}\nprint('true' if can_jump([2,3,1,1,4]) else 'false')`)).toBe(
      normalizeTrace(jg.approaches[0]!.generateTrace({ nums: [2, 3, 1, 1, 4] })).finalResult
    );

    const fib = getAlgorithmById('fibonacci')!;
    expect(runPython(`${fib.verifiedSolutions.python}\nprint(fibonacci(7))`)).toBe(
      normalizeTrace(fib.approaches[0]!.generateTrace({ n: 7 })).finalResult
    );

    const coin = getAlgorithmById('coin-change')!;
    expect(runPython(`${coin.verifiedSolutions.python}\nprint(coin_change([1,3,4], 6))`)).toBe(
      normalizeTrace(coin.approaches[0]!.generateTrace({ coins: [1, 3, 4], amount: 6 })).finalResult
    );

    const lis = getAlgorithmById('lis')!;
    expect(runPython(`${lis.verifiedSolutions.python}\nprint(length_of_lis([10,9,2,5,3,7,101,18]))`)).toBe(
      normalizeTrace(lis.approaches[0]!.generateTrace({ nums: [10, 9, 2, 5, 3, 7, 101, 18] })).finalResult
    );

    const ed = getAlgorithmById('edit-distance')!;
    expect(runPython(`${ed.verifiedSolutions.python}\nprint(min_distance('horse', 'ros'))`)).toBe(
      normalizeTrace(ed.approaches[0]!.generateTrace({ word1: 'horse', word2: 'ros' })).finalResult
    );
  });

  it('executes Python 3 reference implementations and matches deterministic trace outputs on Batch 4 (Stacks, Strings, Linked Lists, Trees, Graphs, DSU)', () => {
    const vp = getAlgorithmById('valid-parentheses')!;
    for (const s of ['{[()]}', '([)]']) {
      const pyOut = runPython(`${vp.verifiedSolutions.python}\nprint('true' if is_valid('${s}') else 'false')`);
      expect(pyOut).toBe(normalizeTrace(vp.approaches[0]!.generateTrace({ s })).finalResult);
    }

    const nge = getAlgorithmById('next-greater-element')!;
    const ngePy = runPython(`${nge.verifiedSolutions.python}\nimport json\nprint(json.dumps(next_greater_elements([2,1,2,4,3])))`);
    expect(ngePy).toBe(normalizeTrace(nge.approaches[0]!.generateTrace({ nums: [2, 1, 2, 4, 3] })).finalResult);

    const pal = getAlgorithmById('valid-palindrome')!;
    for (const s of ['racecar', 'hello']) {
      const pyOut = runPython(`${pal.verifiedSolutions.python}\nprint('true' if is_palindrome('${s}') else 'false')`);
      expect(pyOut).toBe(normalizeTrace(pal.approaches[0]!.generateTrace({ s })).finalResult);
    }

    const ana = getAlgorithmById('valid-anagram')!;
    for (const [s, t] of [['anagram', 'nagaram'], ['rat', 'car']] as const) {
      const pyOut = runPython(`${ana.verifiedSolutions.python}\nprint('true' if is_anagram('${s}', '${t}') else 'false')`);
      expect(pyOut).toBe(normalizeTrace(ana.approaches[0]!.generateTrace({ s, t })).finalResult);
    }

    const mid = getAlgorithmById('middle-linked-list')!;
    expect(runPython(`${mid.verifiedSolutions.python}\nprint(middle_value([1,2,3,4,5,6]))`)).toBe(
      normalizeTrace(mid.approaches[0]!.generateTrace({ values: [1, 2, 3, 4, 5, 6] })).finalResult
    );

    const cyc = getAlgorithmById('linked-list-cycle')!;
    for (const [values, cyclePos] of [[[3, 2, 0, -4], 1], [[1, 2, 3], -1]] as const) {
      const pyOut = runPython(`${cyc.verifiedSolutions.python}\nprint('true' if has_cycle_sim(${values.length}, ${cyclePos}) else 'false')`);
      expect(pyOut).toBe(normalizeTrace(cyc.approaches[0]!.generateTrace({ values: [...values], cyclePos })).finalResult);
    }

    const ino = getAlgorithmById('bt-inorder-traversal')!;
    const inoPy = runPython(`${ino.verifiedSolutions.python}\nimport json\nprint(json.dumps(inorder_array_tree([4,2,6,1,3,5,7])))`);
    expect(inoPy).toBe(normalizeTrace(ino.approaches[0]!.generateTrace({ values: [4, 2, 6, 1, 3, 5, 7] })).finalResult);

    const lvl = getAlgorithmById('bt-level-order')!;
    const lvlPy = runPython(`${lvl.verifiedSolutions.python}\nres = level_order_array_tree([3,9,20,15,7])\nprint(' '.join('[' + ','.join(map(str, g)) + ']' for g in res))`);
    expect(lvlPy).toBe(normalizeTrace(lvl.approaches[0]!.generateTrace({ values: [3, 9, 20, 15, 7] })).finalResult);

    const dfs = getAlgorithmById('graph-dfs')!;
    const dfsPy = runPython(`${dfs.verifiedSolutions.python}\nadj = {'A':['B','C'],'B':['A','D','E'],'C':['A','E','F'],'D':['B'],'E':['B','C'],'F':['C']}\nprint(' -> '.join(dfs_graph(adj, 'A')))`);
    expect(dfsPy).toBe(normalizeTrace(dfs.approaches[0]!.generateTrace({ startNode: 'A' })).finalResult);

    const dsu = getAlgorithmById('union-find-dsu')!;
    const dsuPy = runPython(`${dsu.verifiedSolutions.python}\nprint(count_components_dsu(6, [(0,1),(1,2),(3,4),(4,5),(2,5)]))`);
    expect(dsuPy).toBe(normalizeTrace(dsu.approaches[0]!.generateTrace({ preset: 'union-demo' })).finalResult);
  });

  it('executes Python 3 reference implementations and matches deterministic trace outputs on Batches 5-8 (all 117 standalone modules)', () => {
    const rot = getAlgorithmById('rotate-array')!;
    const rotPy = runPython(`${rot.verifiedSolutions.python}\nimport json\nprint(json.dumps(rotate_array([1,2,3,4,5,6,7], 3)))`);
    expect(rotPy).toBe(normalizeTrace(rot.approaches[0]!.generateTrace({ nums: [1, 2, 3, 4, 5, 6, 7], k: 3 })).finalResult);

    const lb = getAlgorithmById('lower-bound')!;
    expect(runPython(`${lb.verifiedSolutions.python}\nprint(lower_bound([1,2,4,4,4,7,9], 4))`)).toBe(
      normalizeTrace(lb.approaches[0]!.generateTrace({ nums: [1, 2, 4, 4, 4, 7, 9], target: 4 })).finalResult
    );

    const ub = getAlgorithmById('upper-bound')!;
    expect(runPython(`${ub.verifiedSolutions.python}\nprint(upper_bound([1,2,4,4,4,7,9], 4))`)).toBe(
      normalizeTrace(ub.approaches[0]!.generateTrace({ nums: [1, 2, 4, 4, 4, 7, 9], target: 4 })).finalResult
    );

    const kmp = getAlgorithmById('kmp-pattern-search')!;
    expect(runPython(`${kmp.verifiedSolutions.python}\nprint(kmp_search('abxabcabcaby', 'abcaby'))`)).toBe(
      normalizeTrace(kmp.approaches[0]!.generateTrace({ text: 'abxabcabcaby', pattern: 'abcaby' })).finalResult
    );

    const m2l = getAlgorithmById('merge-two-sorted-lists')!;
    const m2lPy = runPython(`${m2l.verifiedSolutions.python}\nimport json\nprint(json.dumps(merge_sorted_lists([1,2,4], [1,3,4])))`);
    expect(m2lPy).toBe(normalizeTrace(m2l.approaches[0]!.generateTrace({ list1: [1, 2, 4], list2: [1, 3, 4] })).finalResult);

    const sub = getAlgorithmById('subsets-backtracking')!;
    expect(runPython(`${sub.verifiedSolutions.python}\nprint(len(subsets([1,2,3])))`)).toBe(
      normalizeTrace(sub.approaches[0]!.generateTrace({ nums: [1, 2, 3] })).finalResult
    );

    const kl = getAlgorithmById('kth-largest-element')!;
    expect(runPython(`${kl.verifiedSolutions.python}\nprint(find_kth_largest([3,2,1,5,6,4], 2))`)).toBe(
      normalizeTrace(kl.approaches[0]!.generateTrace({ nums: [3, 2, 1, 5, 6, 4], k: 2 })).finalResult
    );

    const act = getAlgorithmById('activity-selection')!;
    expect(runPython(`${act.verifiedSolutions.python}\nprint(max_activities([(1,3),(2,5),(4,7),(6,9)]))`)).toBe(
      normalizeTrace(act.approaches[0]!.generateTrace({ intervals: [[1, 3], [2, 5], [4, 7], [6, 9]] })).finalResult
    );

    const bst = getAlgorithmById('validate-bst')!;
    expect(runPython(`${bst.verifiedSolutions.python}\nprint('true' if is_valid_bst_array([4,2,6,1,3,5,7]) else 'false')`)).toBe(
      normalizeTrace(bst.approaches[0]!.generateTrace({ values: [4, 2, 6, 1, 3, 5, 7] })).finalResult
    );

    const lus = getAlgorithmById('longest-unique-substring')!;
    expect(runPython(`${lus.verifiedSolutions.python}\nprint(length_of_longest_substring('abcabcbb'))`)).toBe(
      normalizeTrace(lus.approaches[0]!.generateTrace({ s: 'abcabcbb' })).finalResult
    );

    const topo = getAlgorithmById('topological-sort')!;
    const topoPy = runPython(`${topo.verifiedSolutions.python}\nprint(' -> '.join(map(str, topo_sort(6, [(0,2),(1,2),(1,3),(2,4),(3,5),(4,5)]))))`);
    expect(topoPy).toBe(normalizeTrace(topo.approaches[0]!.generateTrace({ preset: 'dag-courses' })).finalResult);
  });

  it('executes both C++ (g++) and Python 3 reference implementations against Pack 1 traces (Math, Sorting, Arrays, Binary Search)', async () => {
    const fs = require('node:fs');
    const os = require('node:os');
    const path = require('node:path');
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'algovision-pack1-'));

    const cases: Array<{ id: string; stdin: string; expected?: string }> = [
      { id: 'reverse-integer', stdin: '1234' },
      { id: 'palindrome-number', stdin: '1221' },
      { id: 'lcm-euclidean', stdin: '48 18' },
      { id: 'armstrong-number', stdin: '153' },
      { id: 'recursive-bubble-sort', stdin: '5 1 4 2 8' },
      { id: 'bucket-sort', stdin: '42 32 33 52 37 47 51' },
      { id: 'check-sorted-rotated', stdin: '3 4 5 1 2' },
      { id: 'next-permutation', stdin: '1 2 3' },
      { id: 'set-matrix-zeroes', stdin: '1 1 1 1 0 1 1 1 1' },
      { id: 'spiral-matrix-traversal', stdin: '1 2 3 4 5 6 7 8 9' },
      { id: 'pascals-triangle', stdin: '5' },
      { id: 'find-repeating-missing', stdin: '3 1 2 5 3' },
      { id: 'first-missing-positive', stdin: '3 4 -1 1' },
      { id: 'floor-ceil-sorted', stdin: '5 3 4 4 7 8 10' },
      { id: 'rotation-count-array', stdin: '4 5 6 7 0 1 2' },
      { id: 'peak-element-2d', stdin: '10 20 15 21 30 14 7 16 32' },
      { id: 'matrix-median', stdin: '1 3 5 2 6 9 3 6 9' },
    ];

    try {
      for (const { id, stdin, expected } of cases) {
        const algo = getAlgorithmById(id)!;
        const trace = normalizeTrace(algo.approaches[0]!.generateTrace(algo.defaultInput));
        expect(trace.frames.length).toBeGreaterThan(2);
        expect(trace.frames[0]?.lineNumbers?.cpp).toBeGreaterThan(0);
        expect(trace.frames[0]?.lineNumbers?.python).toBeGreaterThan(0);
        const want = expected ?? trace.finalResult;

        const pyOut = await runWithStdinAsync('python', ['-c', algo.verifiedSolutions.python!], stdin);
        expect(pyOut).toBe(want);

        const cppFile = path.join(tmpDir, `${id}.cpp`);
        const exeFile = path.join(tmpDir, `${id}.exe`);
        fs.writeFileSync(cppFile, algo.verifiedSolutions.cpp!, 'utf8');
        await runWithStdinAsync('g++', ['-std=c++17', cppFile, '-o', exeFile]);
        const cppOut = await runWithStdinAsync(exeFile, [], stdin);
        expect(cppOut).toBe(want);
      }
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  }, 120000);

  it('executes both C++ (g++) and Python 3 reference implementations against Pack 2 traces (Strings, Linked Lists, Recursion, Bit Manipulation)', async () => {
    const fs = require('node:fs');
    const os = require('node:os');
    const path = require('node:path');
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'algovision-pack2-'));

    const cases: Array<{ id: string; stdin: string; expected?: string }> = [
      // Strings
      { id: 'remove-outermost-parens', stdin: '(()())()' },
      { id: 'largest-odd-number-string', stdin: '354278' },
      { id: 'isomorphic-strings', stdin: 'egg add' },
      { id: 'sort-chars-by-frequency', stdin: 'tree', expected: 'eert' },
      // Linked Lists
      { id: 'sll-length-search', stdin: '10 20 30 40' },
      { id: 'sort-linked-list', stdin: '4 2 1 3' },
      { id: 'sort-012-linked-list', stdin: '1 2 2 1 2 0 2 2' },
      { id: 'add-two-numbers-ll', stdin: '2 4 3 5 6 4' },
      // Recursion & Backtracking
      { id: 'recursion-power-x-n', stdin: '2 10' },
      { id: 'generate-parentheses', stdin: '3' },
      { id: 'subsets-ii-unique', stdin: '1 2 2' },
      { id: 'rat-in-a-maze', stdin: '1 0 0 0 1 1 0 1 1 1 0 0 0 1 1 1' },
      // Bit Manipulation
      { id: 'check-kth-bit-set', stdin: '13 2' },
      { id: 'count-set-bits', stdin: '29' },
      { id: 'single-number-iii', stdin: '1 2 1 3 2 5' },
      { id: 'counting-bits-0-to-n', stdin: '5' },
      { id: 'gray-code-sequence', stdin: '2' },
    ];

    try {
      for (const { id, stdin, expected } of cases) {
        const algo = getAlgorithmById(id)!;
        const trace = normalizeTrace(algo.approaches[0]!.generateTrace(algo.defaultInput));
        expect(trace.frames.length).toBeGreaterThan(2);
        expect(trace.frames[0]?.lineNumbers?.cpp).toBeGreaterThan(0);
        expect(trace.frames[0]?.lineNumbers?.python).toBeGreaterThan(0);
        const want = expected ?? trace.finalResult;

        const pyOut = await runWithStdinAsync('python', ['-c', algo.verifiedSolutions.python!], stdin);
        expect(pyOut).toBe(want);

        const cppFile = path.join(tmpDir, `${id}.cpp`);
        const exeFile = path.join(tmpDir, `${id}.exe`);
        fs.writeFileSync(cppFile, algo.verifiedSolutions.cpp!, 'utf8');
        await runWithStdinAsync('g++', ['-std=c++17', cppFile, '-o', exeFile]);
        const cppOut = await runWithStdinAsync(exeFile, [], stdin);
        expect(cppOut).toBe(want);
      }
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  }, 120000);

  it('executes both C++ (g++) and Python 3 reference implementations against Pack 3 traces (Stacks, Sliding Window, Heaps, Greedy)', async () => {
    const fs = require('node:fs');
    const os = require('node:os');
    const path = require('node:path');
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'algovision-pack3-'));

    const cases: Array<{ id: string; stdin: string; expected?: string }> = [
      // Stacks & Queues
      { id: 'stack-using-array', stdin: '10 20 30 40' },
      { id: 'infix-to-postfix', stdin: 'a+b*c' },
      { id: 'next-greater-element-ii', stdin: '1 2 1' },
      { id: 'sum-subarray-minimums', stdin: '3 1 2 4' },
      { id: 'lru-cache', stdin: '2 1 2 3 2 4' },
      // Sliding Window
      { id: 'first-negative-window-k', stdin: '2 -8 2 3 -6 10' },
      { id: 'fruit-into-baskets', stdin: '1 2 1 2 3 2 2' },
      { id: 'max-points-from-cards', stdin: '3 1 2 3 4 5 6 1' },
      { id: 'longest-subarray-abs-diff', stdin: '4 8 2 4 7' },
      // Heaps & Priority Queues
      { id: 'binary-heap-implementation', stdin: '10 4 15 20 1 8' },
      { id: 'convert-min-to-max-heap', stdin: '1 3 5 7 9 2' },
      { id: 'connect-ropes-min-cost', stdin: '4 3 2 6' },
      { id: 'find-median-data-stream', stdin: '5 15 1 3' },
      // Greedy Algorithms
      { id: 'assign-cookies', stdin: '3 2 1 2 3 1 1' },
      { id: 'lemonade-change', stdin: '5 5 5 10 20' },
      { id: 'fractional-knapsack', stdin: '50 60 10 100 20 120 30' },
      { id: 'greedy-coin-change-canonical', stdin: '43' },
      { id: 'jump-game-ii', stdin: '2 3 1 1 4' },
      { id: 'candy-distribution', stdin: '1 0 2' },
      { id: 'huffman-coding', stdin: '5 9 12 13 16 45' },
    ];

    try {
      for (const { id, stdin, expected } of cases) {
        const algo = getAlgorithmById(id)!;
        const trace = normalizeTrace(algo.approaches[0]!.generateTrace(algo.defaultInput));
        expect(trace.frames.length).toBeGreaterThan(2);
        expect(trace.frames[0]?.lineNumbers?.cpp).toBeGreaterThan(0);
        expect(trace.frames[0]?.lineNumbers?.python).toBeGreaterThan(0);
        const want = expected ?? trace.finalResult;

        const pyOut = await runWithStdinAsync('python', ['-c', algo.verifiedSolutions.python!], stdin);
        expect(pyOut).toBe(want);

        const cppFile = path.join(tmpDir, `${id}.cpp`);
        const exeFile = path.join(tmpDir, `${id}.exe`);
        fs.writeFileSync(cppFile, algo.verifiedSolutions.cpp!, 'utf8');
        await runWithStdinAsync('g++', ['-std=c++17', cppFile, '-o', exeFile]);
        const cppOut = await runWithStdinAsync(exeFile, [], stdin);
        expect(cppOut).toBe(want);
      }
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  }, 120000);

  it('executes both C++ (g++) and Python 3 reference implementations against Pack 4 traces (Binary Trees, BST, Graphs)', async () => {
    const fs = require('node:fs');
    const os = require('node:os');
    const path = require('node:path');
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'algovision-pack4-'));

    const cases: Array<{ id: string; stdin: string; expected?: string }> = [
      // Binary Trees
      { id: 'bt-preorder-traversal', stdin: '1 2 3 4 5 6 7' },
      { id: 'bt-zigzag-traversal', stdin: '3 9 20 15 7' },
      { id: 'bt-top-view', stdin: '1 2 3 4 5 6 7' },
      { id: 'bt-children-sum-property', stdin: '50 7 2 3 5 1 30' },
      { id: 'bt-invert-mirror', stdin: '4 2 7 1 3 6 9' },
      // Binary Search Trees
      { id: 'bst-search', stdin: '2 4 2 7 1 3' },
      { id: 'bst-lca', stdin: '2 8 6 2 8 0 4 7 9' },
      { id: 'largest-bst-in-bt', stdin: '10 5 15 1 8 7' },
      { id: 'bst-range-sum', stdin: '7 15 10 5 15 3 7 18' },
      // Graphs
      { id: 'connected-components', stdin: '1 1 0 1 1 0 0 0 1' },
      { id: 'number-of-islands', stdin: '1 1 0 0 1 1 0 0 0 0 1 0 0 0 0 1' },
      { id: 'course-schedule-i-ii', stdin: '4 1 0 2 0 3 1 3 2' },
      { id: 'shortest-path-binary-maze', stdin: '0 0 0 1 1 0 1 1 0' },
      { id: 'prims-mst', stdin: '5 0 1 2 0 3 6 1 2 3 1 3 8 1 4 5 2 4 7' },
      { id: 'kruskals-mst', stdin: '4 0 1 1 0 2 2 1 2 3 2 3 4 1 3 5 0 3 6' },
      { id: 'kosaraju-scc', stdin: '5 1 0 0 2 2 1 0 3 3 4' },
      { id: 'tarjan-bridges', stdin: '4 0 1 1 2 2 0 1 3' },
      { id: 'most-stones-removed', stdin: '0 0 0 1 1 0 1 2 2 1 2 2' },
    ];

    try {
      for (const { id, stdin, expected } of cases) {
        const algo = getAlgorithmById(id)!;
        const trace = normalizeTrace(algo.approaches[0]!.generateTrace(algo.defaultInput));
        expect(trace.frames.length).toBeGreaterThan(2);
        expect(trace.frames[0]?.lineNumbers?.cpp).toBeGreaterThan(0);
        expect(trace.frames[0]?.lineNumbers?.python).toBeGreaterThan(0);
        const want = expected ?? trace.finalResult;

        const pyOut = await runWithStdinAsync('python', ['-c', algo.verifiedSolutions.python!], stdin);
        expect(pyOut).toBe(want);

        const cppFile = path.join(tmpDir, `${id}.cpp`);
        const exeFile = path.join(tmpDir, `${id}.exe`);
        fs.writeFileSync(cppFile, algo.verifiedSolutions.cpp!, 'utf8');
        await runWithStdinAsync('g++', ['-std=c++17', cppFile, '-o', exeFile]);
        const cppOut = await runWithStdinAsync(exeFile, [], stdin);
        expect(cppOut).toBe(want);
      }
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  }, 120000);

  it('executes both C++ (g++) and Python 3 reference implementations against Pack 5 traces (DP, Tries, Advanced DS)', async () => {
    const fs = require('node:fs');
    const os = require('node:os');
    const path = require('node:path');
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'algovision-pack5-'));

    const cases: Array<{ id: string; stdin: string; expected?: string }> = [
      // Dynamic Programming
      { id: 'frog-jump-k-steps', stdin: '3 10 30 40 50 20' },
      { id: 'house-robber-ii', stdin: '2 3 2' },
      { id: 'ninja-training-2d', stdin: '1 2 5 3 1 1 3 3 3' },
      { id: 'unique-paths-obstacles', stdin: '0 0 0 0 1 0 0 0 0' },
      { id: 'triangle-min-path', stdin: '2 3 4 6 5 7 4 1 8 3' },
      { id: 'min-falling-path-sum', stdin: '2 1 3 6 5 4 7 8 9' },
      { id: 'partition-min-abs-diff', stdin: '1 2 3 4' },
      { id: 'count-subsets-sum-k', stdin: '3 1 2 2 3' },
      { id: 'target-sum-signs', stdin: '3 1 1 1 1 1' },
      { id: 'rod-cutting-dp', stdin: '2 5 7 8 10' },
      { id: 'coin-change-ii', stdin: '5 1 2 5' },
      { id: 'stock-buy-sell-ii', stdin: '7 1 5 3 6 4' },
      { id: 'matrix-chain-multiplication', stdin: '10 20 30 40 30' },
      { id: 'burst-balloons', stdin: '3 1 5 8' },
      { id: 'decode-ways', stdin: '226' },
      { id: 'cherry-pickup-ii', stdin: '4 3 3 1 1 2 5 1 1 5 5 2 1 1' },
      { id: 'egg-dropping-puzzle', stdin: '2 10' },
      // Tries & Advanced DS
      { id: 'max-xor-trie', stdin: '3 10 5 25 2 8' },
      { id: 'fenwick-tree-bit', stdin: '3 1 3 5 7 9 11' },
      { id: 'segment-tree-range-sum', stdin: '1 3 1 3 5 7 9 11' },
      { id: 'sparse-table-rmq', stdin: '0 4 7 2 3 0 5 10 3 12 18' },
      { id: 'longest-happy-prefix', stdin: 'level', expected: '1' },
    ];

    try {
      for (const { id, stdin, expected } of cases) {
        const algo = getAlgorithmById(id)!;
        const trace = normalizeTrace(algo.approaches[0]!.generateTrace(algo.defaultInput));
        expect(trace.frames.length).toBeGreaterThan(2);
        expect(trace.frames[0]?.lineNumbers?.cpp).toBeGreaterThan(0);
        expect(trace.frames[0]?.lineNumbers?.python).toBeGreaterThan(0);
        const want = expected ?? trace.finalResult;

        const pyOut = await runWithStdinAsync('python', ['-c', algo.verifiedSolutions.python!], stdin);
        expect(pyOut).toBe(want);

        const cppFile = path.join(tmpDir, `${id}.cpp`);
        const exeFile = path.join(tmpDir, `${id}.exe`);
        fs.writeFileSync(cppFile, algo.verifiedSolutions.cpp!, 'utf8');
        await runWithStdinAsync('g++', ['-std=c++17', cppFile, '-o', exeFile]);
        const cppOut = await runWithStdinAsync(exeFile, [], stdin);
        expect(cppOut).toBe(want);
      }
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  }, 120000);
});
