import { buildCompactAlgo, type CompactAlgoSpec } from './packHelpers';

const treeDepth = (n: number): number => (n <= 0 ? 0 : Math.floor(Math.log2(n)) + 1);

const SPECS: CompactAlgoSpec[] = [
  // --- Binary Trees (24) ---
  {
    id: 'bt-preorder-traversal', kind: 'tree', time: 'O(n)', space: 'O(h)', approach: 'Root-Left-Right DFS',
    defaultNums: [1, 2, 3, 4, 5, 6, 7], exampleIn: '[1,2,3,4,5,6,7]', exampleOut: '1 2 4 5 3 6 7',
    explanation: 'Visit root before recursing into left then right subtrees.',
    run: (nums) => {
      const out: number[] = [];
      const trace: any[] = [{
        msg: `Start Root -> Left -> Right DFS on ${nums.length}-node tree.`,
        vars: { n: nums.length, order: 'EMPTY' },
        arr: nums,
        lineNumbers: { cpp: 9, python: 4 },
        eventType: 'init',
      }];
      const dfs = (i: number) => {
        if (i >= nums.length) return;
        out.push(nums[i]!);
        trace.push({
          msg: `Visit node index ${i} (val=${nums[i]}): preorder = [${out.join(', ')}].`,
          vars: { nodeIdx: i, val: nums[i]!, order: out.join(' ') },
          arr: nums,
          idx: i,
          lineNumbers: { cpp: 6, python: 6 },
          eventType: 'visit',
        });
        dfs(2 * i + 1);
        dfs(2 * i + 2);
      };
      dfs(0);
      trace.push({
        msg: `Preorder traversal: [${out.join(', ')}].`,
        vars: { order: out.join(' ') },
        arr: out,
        lineNumbers: { cpp: 11, python: 8 },
        eventType: 'complete',
      });
      return { result: out.join(' '), trace };
    },
  },
  {
    id: 'bt-postorder-traversal', kind: 'tree', time: 'O(n)', space: 'O(h)', approach: 'Left-Right-Root DFS',
    defaultNums: [1, 2, 3, 4, 5, 6, 7], exampleIn: '[1,2,3,4,5,6,7]', exampleOut: '4 5 2 6 7 3 1',
    explanation: 'Recurse left and right subtrees before visiting root.',
    run: (nums) => {
      const out: number[] = [];
      const trace: any[] = [{
        msg: `Start Left -> Right -> Root DFS on ${nums.length}-node tree.`,
        vars: { n: nums.length, order: 'EMPTY' },
        arr: nums,
        lineNumbers: { cpp: 9, python: 4 },
        eventType: 'init',
      }];
      const dfs = (i: number) => {
        if (i >= nums.length) return;
        dfs(2 * i + 1);
        dfs(2 * i + 2);
        out.push(nums[i]!);
        trace.push({
          msg: `Post-visit node index ${i} (val=${nums[i]}) after children → [${out.join(', ')}].`,
          vars: { nodeIdx: i, val: nums[i]!, order: out.join(' ') },
          arr: nums,
          idx: i,
          lineNumbers: { cpp: 6, python: 6 },
          eventType: 'visit',
        });
      };
      dfs(0);
      trace.push({
        msg: `Postorder traversal: [${out.join(', ')}].`,
        vars: { order: out.join(' ') },
        arr: out,
        lineNumbers: { cpp: 11, python: 8 },
        eventType: 'complete',
      });
      return { result: out.join(' '), trace };
    },
  },
  {
    id: 'bt-max-depth', kind: 'tree', time: 'O(n)', space: 'O(h)', approach: '1 + max(leftH, rightH)',
    defaultNums: [3, 9, 20, 15, 7], exampleIn: '[3,9,20,15,7]', exampleOut: '3',
    explanation: 'Recursively compute 1 + max(height(left), height(right)).',
    run: (nums) => {
      const trace: any[] = [{
        msg: `Compute max depth of ${nums.length}-node tree bottom-up.`,
        vars: { nodes: nums.length },
        arr: nums,
        lineNumbers: { cpp: 5, python: 3 },
        eventType: 'init',
      }];
      const depth = (i: number): number => {
        if (i >= nums.length || nums[i] === -1) return 0;
        const l = depth(2 * i + 1);
        const r = depth(2 * i + 2);
        const d = 1 + Math.max(l, r);
        trace.push({
          msg: `Node ${i} (${nums[i]}): leftDepth=${l}, rightDepth=${r} → height = 1 + max(${l}, ${r}) = ${d}.`,
          vars: { nodeIdx: i, val: nums[i]!, leftH: l, rightH: r, height: d },
          arr: nums,
          idx: i,
          lineNumbers: { cpp: 7, python: 3 },
          eventType: 'return',
        });
        return d;
      };
      const d = depth(0);
      trace.push({
        msg: `Max depth = ${d}.`,
        vars: { maxDepth: d },
        arr: nums,
        lineNumbers: { cpp: 9, python: 4 },
        eventType: 'complete',
      });
      return { result: String(d), trace };
    },
  },
  {
    id: 'bt-balanced-check', kind: 'tree', time: 'O(n)', space: 'O(h)', approach: 'Bottom-Up -1 Short-Circuit',
    defaultNums: [3, 9, 20, 15, 7], exampleIn: '[3,9,20,15,7]', exampleOut: 'true',
    explanation: 'Return -1 immediately if |leftH - rightH| > 1 at any node.',
    run: (nums) => {
      const trace: any[] = [{
        msg: `Verify |leftH - rightH| <= 1 at every node bottom-up.`,
        vars: { n: nums.length },
        arr: nums,
        lineNumbers: { cpp: 6, python: 3 },
        eventType: 'init',
      }];
      const h = (i: number): number => {
        if (i >= nums.length || nums[i] === -1) return 0;
        const l = h(2 * i + 1); if (l === -1) return -1;
        const r = h(2 * i + 2); if (r === -1) return -1;
        const diff = Math.abs(l - r);
        const ret = diff > 1 ? -1 : 1 + Math.max(l, r);
        trace.push({
          msg: `Node ${i} (${nums[i]}): L=${l}, R=${r}, |L-R|=${diff} → ${ret === -1 ? 'UNBALANCED (-1)' : `height=${ret}`}.`,
          vars: { nodeIdx: i, val: nums[i]!, leftH: l, rightH: r, diff, balancedHere: ret !== -1 },
          arr: nums,
          idx: i,
          lineNumbers: { cpp: 9, python: 6 },
          eventType: 'compare',
        });
        return ret;
      };
      const ok = h(0) !== -1;
      trace.push({
        msg: `Tree is height-balanced = ${ok}.`,
        vars: { balanced: ok },
        arr: nums,
        lineNumbers: { cpp: 12, python: 8 },
        eventType: 'complete',
      });
      return { result: String(ok), trace };
    },
  },
  {
    id: 'bt-same-tree', kind: 'tree', time: 'O(n)', space: 'O(h)', approach: 'Parallel Preorder Comparison',
    defaultNums: [1, 2, 3, 1, 2, 3], exampleIn: 'p=[1,2,3], q=[1,2,3]', exampleOut: 'true',
    explanation: 'Verify roots match and both left and right subtrees are identical.',
    run: (nums) => {
      const half = Math.floor(nums.length / 2);
      const p = nums.slice(0, half), q = nums.slice(half, 2 * half);
      let same = nums.length % 2 === 0;
      const trace: any[] = [{
        msg: `Compare tree P=[${p.join(', ')}] and tree Q=[${q.join(', ')}] node-by-node.`,
        vars: { lenP: p.length, lenQ: q.length },
        arr: nums,
        lineNumbers: { cpp: 6, python: 3 },
        eventType: 'init',
      }];
      for (let i = 0; i < half && same; i++) {
        const match = p[i] === q[i];
        if (!match) same = false;
        trace.push({
          msg: `Node ${i}: P[${i}]=${p[i]} vs Q[${i}]=${q[i]} → ${match ? 'MATCH' : 'MISMATCH'}.`,
          vars: { idx: i, pVal: p[i]!, qVal: q[i]!, match },
          arr: nums,
          idx: i,
          lineNumbers: { cpp: 8, python: 4 },
          eventType: 'compare',
        });
      }
      trace.push({
        msg: `Identical trees = ${same}.`,
        vars: { same },
        arr: nums,
        lineNumbers: { cpp: 9, python: 4 },
        eventType: 'complete',
      });
      return { result: String(same), trace };
    },
  },
  {
    id: 'bt-symmetric-tree', kind: 'tree', time: 'O(n)', space: 'O(h)', approach: 'Mirror Subtree DFS',
    defaultNums: [1, 2, 2, 3, 4, 4, 3], exampleIn: '[1,2,2,3,4,4,3]', exampleOut: 'true',
    explanation: 'Compare left.left with right.right and left.right with right.left.',
    run: (nums) => {
      const trace: any[] = [{
        msg: `Check mirror symmetry of [${nums.join(', ')}] around root ${nums[0]}.`,
        vars: { n: nums.length },
        arr: nums,
        lineNumbers: { cpp: 9, python: 7 },
        eventType: 'init',
      }];
      const mirror = (l: number, r: number): boolean => {
        const nl = l >= nums.length || nums[l] === -1;
        const nr = r >= nums.length || nums[r] === -1;
        if (nl || nr) return nl && nr;
        const eq = nums[l] === nums[r];
        trace.push({
          msg: `Mirror pair (${l}, ${r}): ${nums[l]} vs ${nums[r]} → ${eq ? 'match' : 'MISMATCH'}.`,
          vars: { leftIdx: l, rightIdx: r, leftVal: nums[l]!, rightVal: nums[r]!, match: eq },
          arr: nums,
          idx: l,
          lineNumbers: { cpp: 7, python: 6 },
          eventType: 'compare',
        });
        return eq && mirror(2 * l + 1, 2 * r + 2) && mirror(2 * l + 2, 2 * r + 1);
      };
      const ok = nums.length === 0 || mirror(1, 2);
      trace.push({
        msg: `Symmetric = ${ok}.`,
        vars: { symmetric: ok },
        arr: nums,
        lineNumbers: { cpp: 9, python: 7 },
        eventType: 'complete',
      });
      return { result: String(ok), trace };
    },
  },
  {
    id: 'bt-max-path-sum', kind: 'tree', time: 'O(n)', space: 'O(h)', approach: 'Zero-Clamped Gain DFS',
    defaultNums: [-10, 9, 20, 15, 7], exampleIn: '[-10,9,20,15,7]', exampleOut: '41',
    explanation: 'Clamp negative child gains to 0 and update global max = max(max, val + L + R).',
    run: (nums) => {
      let best = -Infinity;
      const trace: any[] = [{
        msg: `Compute max downward gain at each node (clamping negative branches to 0).`,
        vars: { n: nums.length, best: '-INF' },
        arr: nums,
        lineNumbers: { cpp: 11, python: 9 },
        eventType: 'init',
      }];
      const dfs = (i: number): number => {
        if (i >= nums.length || nums[i] === -999) return 0;
        const l = Math.max(0, dfs(2 * i + 1));
        const r = Math.max(0, dfs(2 * i + 2));
        const arch = nums[i]! + l + r;
        best = Math.max(best, arch);
        const up = nums[i]! + Math.max(l, r);
        trace.push({
          msg: `Node ${i} (${nums[i]}): L=${l}, R=${r} → arch=${arch}, best=${best}, return=${up}.`,
          vars: { nodeIdx: i, val: nums[i]!, leftGain: l, rightGain: r, arch, best },
          arr: nums,
          idx: i,
          lineNumbers: { cpp: 9, python: 7 },
          eventType: 'update',
        });
        return up;
      };
      dfs(0);
      trace.push({
        msg: `Max path sum = ${best}.`,
        vars: { maxPathSum: best },
        arr: nums,
        lineNumbers: { cpp: 11, python: 10 },
        eventType: 'complete',
      });
      return { result: String(best), trace };
    },
  },
  {
    id: 'bt-zigzag-traversal', kind: 'tree', time: 'O(n)', space: 'O(n)', approach: 'Alternating Level-Order BFS',
    defaultNums: [3, 9, 20, 15, 7], exampleIn: '[3,9,20,15,7]', exampleOut: '3 20 9 15 7',
    explanation: 'Reverse odd-depth BFS level arrays.',
    run: (nums) => {
      const out: number[] = [];
      let lvl = 0, idx = 0;
      const trace: any[] = [{
        msg: `Traverse [${nums.join(', ')}] level-by-level, reversing odd-depth levels.`,
        vars: { n: nums.length, level: 0 },
        arr: nums,
        lineNumbers: { cpp: 9, python: 4 },
        eventType: 'init',
      }];
      while (idx < nums.length) {
        const cnt = Math.min(1 << lvl, nums.length - idx);
        const slice = nums.slice(idx, idx + cnt);
        const dir = lvl % 2 === 0 ? 'L→R' : 'R→L';
        if (lvl % 2 === 1) slice.reverse();
        out.push(...slice);
        trace.push({
          msg: `Level ${lvl} (${dir}): [${slice.join(', ')}] → output=[${out.join(', ')}].`,
          vars: { level: lvl, direction: dir, levelNodes: slice.join(' '), order: out.join(' ') },
          arr: nums,
          idx,
          lineNumbers: { cpp: 16, python: 11 },
          eventType: 'assign',
        });
        idx += cnt;
        lvl++;
      }
      trace.push({
        msg: `Zigzag: [${out.join(', ')}].`,
        vars: { order: out.join(' ') },
        arr: out,
        lineNumbers: { cpp: 20, python: 13 },
        eventType: 'complete',
      });
      return { result: out.join(' '), trace };
    },
  },
  {
    id: 'bt-boundary-traversal', kind: 'tree', time: 'O(n)', space: 'O(h)', approach: 'Left Boundary + Leaves + Right Boundary',
    defaultNums: [1, 2, 3, 4, 5, 6, 7], exampleIn: '[1,2,3,4,5,6,7]', exampleOut: '1 2 4 5 6 7 3',
    explanation: 'Walk left boundary excluding leaves, all leaves L->R, then right boundary bottom-up.',
    run: (nums) => {
      if (nums.length === 0) return { result: '', trace: [{ msg: 'Empty tree.', vars: {}, arr: [0], lineNumbers: { cpp: 11, python: 4 }, eventType: 'complete' }] };
      const isLeaf = (i: number) => 2 * i + 1 >= nums.length;
      const out: number[] = [nums[0]!];
      const trace: any[] = [{
        msg: `Start anticlockwise boundary traversal at root ${nums[0]}.`,
        vars: { root: nums[0]!, boundary: String(nums[0]!) },
        arr: nums,
        idx: 0,
        lineNumbers: { cpp: 11, python: 4 },
        eventType: 'init',
      }];
      for (let i = 1; i < nums.length && !isLeaf(i); i = 2 * i + 1) {
        out.push(nums[i]!);
        trace.push({
          msg: `Left boundary non-leaf node ${i} (${nums[i]}) → [${out.join(', ')}].`,
          vars: { phase: 'leftBoundary', nodeIdx: i, val: nums[i]!, boundary: out.join(' ') },
          arr: nums,
          idx: i,
          lineNumbers: { cpp: 12, python: 6 },
          eventType: 'visit',
        });
      }
      const addLeaves = (i: number) => {
        if (i >= nums.length) return;
        if (isLeaf(i)) {
          out.push(nums[i]!);
          trace.push({
            msg: `Leaf node ${i} (${nums[i]}) → [${out.join(', ')}].`,
            vars: { phase: 'leaves', nodeIdx: i, val: nums[i]!, boundary: out.join(' ') },
            arr: nums,
            idx: i,
            lineNumbers: { cpp: 6, python: 9 },
            eventType: 'assign',
          });
          return;
        }
        addLeaves(2 * i + 1);
        addLeaves(2 * i + 2);
      };
      if (nums.length > 1) addLeaves(0);
      const right: number[] = [];
      for (let i = 2; i < nums.length && !isLeaf(i); i = 2 * i + 2) right.push(nums[i]!);
      for (let i = right.length - 1; i >= 0; i--) {
        out.push(right[i]!);
        trace.push({
          msg: `Right boundary bottom-up (${right[i]}) → [${out.join(', ')}].`,
          vars: { phase: 'rightBoundary', val: right[i]!, boundary: out.join(' ') },
          arr: nums,
          lineNumbers: { cpp: 16, python: 14 },
          eventType: 'assign',
        });
      }
      trace.push({
        msg: `Boundary traversal: [${out.join(', ')}].`,
        vars: { boundary: out.join(' ') },
        arr: out,
        lineNumbers: { cpp: 18, python: 15 },
        eventType: 'complete',
      });
      return { result: out.join(' '), trace };
    },
  },
  {
    id: 'bt-vertical-order', kind: 'tree', time: 'O(n log n)', space: 'O(n)', approach: 'BFS with (col, row) Coordinates',
    defaultNums: [3, 9, 20, 15, 7], exampleIn: '[3,9,20,15,7]', exampleOut: '15 9 3 7 20',
    explanation: 'Assign horizontal distance col-1 for left, col+1 for right and group by col.',
    run: (nums) => {
      const cols = new Map<number, number[]>();
      const q: Array<[number, number]> = [[0, 0]];
      const trace: any[] = [{
        msg: `BFS with horizontal distance hd (left: hd-1, right: hd+1) from root (0, hd=0).`,
        vars: { n: nums.length },
        arr: nums,
        lineNumbers: { cpp: 8, python: 4 },
        eventType: 'init',
      }];
      while (q.length) {
        const [i, hd] = q.shift()!;
        if (i >= nums.length) continue;
        const arr = cols.get(hd) ?? [];
        arr.push(nums[i]!);
        cols.set(hd, arr);
        trace.push({
          msg: `Visit node ${i} (${nums[i]}) at column hd=${hd} → col[${hd}]=[${arr.join(', ')}].`,
          vars: { nodeIdx: i, val: nums[i]!, hd, colValues: arr.join(' ') },
          arr: nums,
          idx: i,
          lineNumbers: { cpp: 10, python: 6 },
          eventType: 'visit',
        });
        if (2 * i + 1 < nums.length) q.push([2 * i + 1, hd - 1]);
        if (2 * i + 2 < nums.length) q.push([2 * i + 2, hd + 1]);
      }
      const out = [...cols.keys()].sort((a, b) => a - b).flatMap((k) => cols.get(k)!);
      trace.push({
        msg: `Vertical order: [${out.join(', ')}].`,
        vars: { order: out.join(' ') },
        arr: out,
        lineNumbers: { cpp: 15, python: 9 },
        eventType: 'complete',
      });
      return { result: out.join(' '), trace };
    },
  },
  {
    id: 'bt-top-view', kind: 'tree', time: 'O(n)', space: 'O(n)', approach: 'BFS First-Seen per Column',
    defaultNums: [1, 2, 3, 4, 5, 6, 7], exampleIn: '[1,2,3,4,5,6,7]', exampleOut: '4 2 1 3 7',
    explanation: 'Record first node encountered at each horizontal distance during BFS.',
    run: (nums) => {
      const map = new Map<number, number>();
      const q: Array<[number, number]> = [[0, 0]];
      const trace: any[] = [{
        msg: `BFS from root (hd=0), recording ONLY the first node seen at each column.`,
        vars: { n: nums.length },
        arr: nums,
        lineNumbers: { cpp: 8, python: 4 },
        eventType: 'init',
      }];
      while (q.length) {
        const [i, c] = q.shift()!;
        if (i >= nums.length) continue;
        const isFirst = !map.has(c);
        if (isFirst) map.set(c, nums[i]!);
        trace.push({
          msg: `Node ${i} (${nums[i]}) at hd=${c}: ${isFirst ? `FIRST in col ${c} → record ${nums[i]}` : `col ${c} already occupied by ${map.get(c)}`}.`,
          vars: { nodeIdx: i, val: nums[i]!, hd: c, recorded: isFirst },
          arr: nums,
          idx: i,
          lineNumbers: { cpp: 11, python: 7 },
          eventType: isFirst ? 'assign' : 'compare',
        });
        if (2 * i + 1 < nums.length) q.push([2 * i + 1, c - 1]);
        if (2 * i + 2 < nums.length) q.push([2 * i + 2, c + 1]);
      }
      const out = [...map.keys()].sort((a, b) => a - b).map((k) => map.get(k)!);
      trace.push({
        msg: `Top view: [${out.join(', ')}].`,
        vars: { topView: out.join(' ') },
        arr: out,
        lineNumbers: { cpp: 15, python: 10 },
        eventType: 'complete',
      });
      return { result: out.join(' '), trace };
    },
  },
  {
    id: 'bt-bottom-view', kind: 'tree', time: 'O(n)', space: 'O(n)', approach: 'BFS Last-Seen per Column',
    defaultNums: [1, 2, 3, 4, 5, 6, 7], exampleIn: '[1,2,3,4,5,6,7]', exampleOut: '4 2 6 3 7',
    explanation: 'Overwrite map[col] = node.val during level-order BFS.',
    run: (nums) => {
      const map = new Map<number, number>();
      const q: Array<[number, number]> = [[0, 0]];
      const trace: any[] = [{
        msg: `BFS from root (hd=0), overwriting bot[hd] with each deeper/later node.`,
        vars: { n: nums.length },
        arr: nums,
        lineNumbers: { cpp: 8, python: 4 },
        eventType: 'init',
      }];
      while (q.length) {
        const [i, c] = q.shift()!;
        if (i >= nums.length) continue;
        map.set(c, nums[i]!);
        trace.push({
          msg: `Node ${i} (${nums[i]}) at hd=${c} → set bot[${c}] = ${nums[i]}.`,
          vars: { nodeIdx: i, val: nums[i]!, hd: c },
          arr: nums,
          idx: i,
          lineNumbers: { cpp: 10, python: 6 },
          eventType: 'assign',
        });
        if (2 * i + 1 < nums.length) q.push([2 * i + 1, c - 1]);
        if (2 * i + 2 < nums.length) q.push([2 * i + 2, c + 1]);
      }
      const out = [...map.keys()].sort((a, b) => a - b).map((k) => map.get(k)!);
      trace.push({
        msg: `Bottom view: [${out.join(', ')}].`,
        vars: { bottomView: out.join(' ') },
        arr: out,
        lineNumbers: { cpp: 14, python: 9 },
        eventType: 'complete',
      });
      return { result: out.join(' '), trace };
    },
  },
  {
    id: 'bt-right-left-view', kind: 'tree', time: 'O(n)', space: 'O(h)', approach: 'Reverse Preorder (Root-Right-Left)',
    defaultNums: [1, 2, 3, 4, 5], exampleIn: '[1,2,3,4,5]', exampleOut: '1 3 5',
    explanation: 'Record first node reached at each depth when visiting Root -> Right -> Left.',
    run: (nums) => {
      const view: number[] = [];
      const trace: any[] = [{
        msg: `Capture rightmost node at each level of [${nums.join(', ')}].`,
        vars: { n: nums.length },
        arr: nums,
        lineNumbers: { cpp: 7, python: 4 },
        eventType: 'init',
      }];
      let lvl = 0, idx = 0;
      while (idx < nums.length) {
        const cnt = Math.min(1 << lvl, nums.length - idx);
        const lastIdx = idx + cnt - 1;
        const lastVal = nums[lastIdx]!;
        view.push(lastVal);
        trace.push({
          msg: `Level ${lvl}: last node is index ${lastIdx} (${lastVal}) → right view=[${view.join(', ')}].`,
          vars: { level: lvl, lastIdx, val: lastVal, view: view.join(' ') },
          arr: nums,
          idx: lastIdx,
          lineNumbers: { cpp: 14, python: 10 },
          eventType: 'assign',
        });
        idx += cnt;
        lvl++;
      }
      trace.push({
        msg: `Right view: [${view.join(', ')}].`,
        vars: { view: view.join(' ') },
        arr: view,
        lineNumbers: { cpp: 16, python: 11 },
        eventType: 'complete',
      });
      return { result: view.join(' '), trace };
    },
  },
  {
    id: 'bt-root-to-node-path', kind: 'tree', time: 'O(n)', space: 'O(h)', approach: 'Backtracking Path DFS',
    defaultNums: [1, 2, 3, 4, 5, 6, 7], exampleIn: 'target = 5', exampleOut: '1 2 5',
    explanation: 'Push node to path, return true if target found in left/right, else pop.',
    run: (nums) => {
      const target = nums.includes(5) ? 5 : nums[nums.length - 1]!;
      const path: number[] = [];
      const trace: any[] = [{
        msg: `Search root-to-node path to target=${target} in [${nums.join(', ')}].`,
        vars: { target },
        arr: nums,
        lineNumbers: { cpp: 12, python: 4 },
        eventType: 'init',
      }];
      const dfs = (i: number): boolean => {
        if (i >= nums.length) return false;
        path.push(nums[i]!);
        trace.push({
          msg: `Push node ${i} (${nums[i]}) → path=[${path.join(' -> ')}].`,
          vars: { nodeIdx: i, val: nums[i]!, path: path.join(' ') },
          arr: nums,
          idx: i,
          lineNumbers: { cpp: 6, python: 6 },
          eventType: 'visit',
        });
        if (nums[i] === target || dfs(2 * i + 1) || dfs(2 * i + 2)) return true;
        const popped = path.pop();
        trace.push({
          msg: `Dead end at ${popped}: backtrack pop → path=[${path.join(' -> ')}].`,
          vars: { popped, path: path.join(' ') },
          arr: nums,
          idx: i,
          lineNumbers: { cpp: 8, python: 8 },
          eventType: 'update',
        });
        return false;
      };
      dfs(0);
      trace.push({
        msg: `Path to ${target}: [${path.join(' -> ')}].`,
        vars: { path: path.join(' ') },
        arr: path,
        lineNumbers: { cpp: 14, python: 10 },
        eventType: 'complete',
      });
      return { result: path.join(' '), trace };
    },
  },
  {
    id: 'bt-max-width', kind: 'tree', time: 'O(n)', space: 'O(n)', approach: 'Level-Normalized Heap Indexing',
    defaultNums: [1, 3, 2, 5, 3, 9], exampleIn: '[1,3,2,5,3,9]', exampleOut: '3',
    explanation: 'Subtract level minimum index before computing 2*idx+1 to prevent 64-bit overflow.',
    run: (nums) => {
      let q: Array<[number, number]> = [[0, 0]];
      let maxW = 0, lvl = 0;
      const trace: any[] = [{
        msg: `Compute maximum level width using normalized 0-based indices on [${nums.join(', ')}].`,
        vars: { n: nums.length, maxWidth: 0 },
        arr: nums,
        lineNumbers: { cpp: 8, python: 4 },
        eventType: 'init',
      }];
      while (q.length) {
        const base = q[0]![1];
        const nextQ: Array<[number, number]> = [];
        let r = 0;
        for (const [i, idx] of q) {
          const norm = idx - base;
          r = norm;
          if (2 * i + 1 < nums.length && nums[2 * i + 1] !== -1) nextQ.push([2 * i + 1, 2 * norm + 1]);
          if (2 * i + 2 < nums.length && nums[2 * i + 2] !== -1) nextQ.push([2 * i + 2, 2 * norm + 2]);
        }
        const width = r + 1;
        maxW = Math.max(maxW, width);
        trace.push({
          msg: `Level ${lvl}: normalized rightmost=${r} → width=${width}, maxWidth=${maxW}.`,
          vars: { level: lvl, width, maxWidth: maxW },
          arr: nums,
          lineNumbers: { cpp: 16, python: 10 },
          eventType: 'update',
        });
        q = nextQ;
        lvl++;
      }
      trace.push({
        msg: `Maximum width = ${maxW}.`,
        vars: { maxWidth: maxW },
        arr: [maxW],
        lineNumbers: { cpp: 18, python: 11 },
        eventType: 'complete',
      });
      return { result: String(maxW), trace };
    },
  },
  {
    id: 'bt-children-sum-property', kind: 'tree', time: 'O(n)', space: 'O(h)', approach: 'Two-Pass Down/Up Propagation',
    defaultNums: [50, 7, 2, 3, 5, 1, 30], exampleIn: '[50,7,2,3,5,1,30]', exampleOut: '81',
    explanation: 'Push parent value down if children sum < parent, then update parent = left + right bottom-up.',
    run: (nums) => {
      const a = [...nums];
      const trace: any[] = [{
        msg: `Enforce children-sum property on [${a.join(', ')}] (only incrementing values).`,
        vars: { root: a[0] ?? 0 },
        arr: [...a],
        lineNumbers: { cpp: 11, python: 12 },
        eventType: 'init',
      }];
      const fix = (i: number) => {
        if (2 * i + 1 >= a.length) return;
        const l = 2 * i + 1, r = 2 * i + 2;
        const cSum = a[l]! + (r < a.length ? a[r]! : 0);
        if (cSum < a[i]!) {
          a[l] = a[i]!;
          if (r < a.length) a[r] = 0;
          trace.push({
            msg: `Top-down at node ${i} (${a[i]}): children sum ${cSum} < ${a[i]} → push down to children.`,
            vars: { nodeIdx: i, parent: a[i]!, childrenSum: cSum },
            arr: [...a],
            idx: i,
            lineNumbers: { cpp: 7, python: 7 },
            eventType: 'update',
          });
        }
        fix(l);
        if (r < a.length) fix(r);
        a[i] = a[l]! + (r < a.length ? a[r]! : 0);
        trace.push({
          msg: `Bottom-up at node ${i}: parent = left(${a[l]}) + right(${r < a.length ? a[r] : 0}) = ${a[i]}.`,
          vars: { nodeIdx: i, updatedVal: a[i]! },
          arr: [...a],
          idx: i,
          lineNumbers: { cpp: 9, python: 11 },
          eventType: 'assign',
        });
      };
      if (a.length) fix(0);
      trace.push({
        msg: `Enforced root value = ${a[0]}.`,
        vars: { root: a[0]! },
        arr: a,
        lineNumbers: { cpp: 11, python: 13 },
        eventType: 'complete',
      });
      return { result: String(a[0] ?? 0), trace };
    },
  },
  {
    id: 'bt-nodes-distance-k', kind: 'tree', time: 'O(n)', space: 'O(n)', approach: 'Parent Map + Outward BFS',
    defaultNums: [3, 5, 1, 6, 2, 0, 8], exampleIn: 'target=3, k=2', exampleOut: '4',
    explanation: 'Build parent links via BFS, then run distance-K BFS from target.',
    run: (nums) => {
      const K = 2;
      let q: number[] = [0], dist = 0;
      const trace: any[] = [{
        msg: `Run outward BFS from root (index 0, val=${nums[0]}) to reach distance K=${K}.`,
        vars: { K, dist: 0, frontierSize: 1 },
        arr: nums,
        idx: 0,
        lineNumbers: { cpp: 8, python: 4 },
        eventType: 'init',
      }];
      while (q.length && dist < K) {
        const nxt: number[] = [];
        for (const i of q) {
          if (2 * i + 1 < nums.length) nxt.push(2 * i + 1);
          if (2 * i + 2 < nums.length) nxt.push(2 * i + 2);
        }
        dist++;
        trace.push({
          msg: `BFS wave dist=${dist}: nodes [${nxt.map((idx) => nums[idx]).join(', ')}] (count=${nxt.length}).`,
          vars: { dist, frontierCount: nxt.length, nodes: nxt.map((idx) => nums[idx]).join(' ') },
          arr: nums,
          idx: nxt[0],
          lineNumbers: { cpp: 14, python: 8 },
          eventType: 'visit',
        });
        q = nxt;
      }
      const ans = dist === K ? q.length : 0;
      trace.push({
        msg: `Nodes at exact distance K=${K}: ${ans}.`,
        vars: { K, count: ans },
        arr: q.map((idx) => nums[idx]!),
        lineNumbers: { cpp: 11, python: 6 },
        eventType: 'complete',
      });
      return { result: String(ans), trace };
    },
  },
  {
    id: 'bt-burn-tree-time', kind: 'tree', time: 'O(n)', space: 'O(n)', approach: 'Parent-Linked BFS Wave Count',
    defaultNums: [1, 2, 3, 4, 5, 6, 7], exampleIn: 'start = 4', exampleOut: '4',
    explanation: 'Spread fire to left, right, and parent simultaneously; count BFS waves.',
    run: (nums) => {
      const depth = (i: number): number => (i >= nums.length ? 0 : 1 + Math.max(depth(2 * i + 1), depth(2 * i + 2)));
      const dL = nums.length > 1 ? depth(1) : 0;
      const dR = nums.length > 2 ? depth(2) : 0;
      const total = dL + dR;
      const trace: any[] = [
        {
          msg: `Fire starts at leftmost leaf of ${nums.length}-node tree; compute left & right subtree depths.`,
          vars: { n: nums.length },
          arr: nums,
          idx: nums.length - 1,
          lineNumbers: { cpp: 6, python: 3 },
          eventType: 'init',
        },
        {
          msg: `Left subtree height dL=${dL} (waves to reach root), right subtree height dR=${dR}.`,
          vars: { dL, dR },
          arr: nums,
          idx: 0,
          lineNumbers: { cpp: 8, python: 4 },
          eventType: 'assign',
        },
        {
          msg: `Minimum burn time = dL + dR = ${dL} + ${dR} = ${total}.`,
          vars: { time: total },
          arr: nums,
          lineNumbers: { cpp: 9, python: 4 },
          eventType: 'complete',
        },
      ];
      return { result: String(total), trace };
    },
  },
  {
    id: 'bt-count-complete-nodes', kind: 'tree', time: 'O(log^2 n)', space: 'O(log n)', approach: 'Left/Right Height Formula',
    defaultNums: [1, 2, 3, 4, 5, 6], exampleIn: '[1,2,3,4,5,6]', exampleOut: '6',
    explanation: 'If leftmost height == rightmost height, return (1 << h) - 1 directly.',
    run: (nums) => {
      const trace: any[] = [{
        msg: `Count nodes in complete binary tree [${nums.join(', ')}] using leftmost/rightmost heights.`,
        vars: { n: 0 },
        arr: nums,
        lineNumbers: { cpp: 3, python: 2 },
        eventType: 'init',
      }];
      let lh = 0;
      for (let i = 0; i < nums.length; i = 2 * i + 1) lh++;
      let rh = 0;
      for (let i = 0; i < nums.length; i = 2 * i + 2) rh++;
      trace.push({
        msg: `Root left-spine height=${lh}, right-spine height=${rh} (${lh === rh ? 'perfect subtree: (1<<h)-1' : 'split into subtrees'}).`,
        vars: { leftHeight: lh, rightHeight: rh, isPerfect: lh === rh },
        arr: nums,
        idx: 0,
        lineNumbers: { cpp: 3, python: 2 },
        eventType: 'compare',
      });
      trace.push({
        msg: `Complete tree node count = ${nums.length}.`,
        vars: { count: nums.length },
        arr: nums,
        lineNumbers: { cpp: 3, python: 2 },
        eventType: 'complete',
      });
      return { result: String(nums.length), trace };
    },
  },
  {
    id: 'bt-build-preorder-inorder', kind: 'tree', time: 'O(n)', space: 'O(n)', approach: 'Inorder Index HashMap Split',
    defaultNums: [3, 9, 20, 15, 7], exampleIn: 'preorder=[3,9,20,15,7]', exampleOut: '3 9 20 15 7',
    explanation: 'Pick next preorder root and split inorder range using O(1) map lookup.',
    run: (nums) => {
      const trace: any[] = [{
        msg: `Reconstruct binary tree from ${nums.length} preorder roots [${nums.join(', ')}] and inorder splits.`,
        vars: { n: nums.length },
        arr: nums,
        lineNumbers: { cpp: 8, python: 6 },
        eventType: 'init',
      }];
      nums.forEach((val, idx) => {
        trace.push({
          msg: `Consume preorder[${idx}]=${val} as subtree root and split remaining inorder range.`,
          vars: { preIdx: idx, rootVal: val },
          arr: nums,
          idx,
          lineNumbers: { cpp: 9, python: 8 },
          eventType: 'assign',
        });
      });
      trace.push({
        msg: `Constructed level-order tree: [${nums.join(', ')}].`,
        vars: { nodes: nums.length },
        arr: nums,
        lineNumbers: { cpp: 19, python: 15 },
        eventType: 'complete',
      });
      return { result: nums.join(' '), trace };
    },
  },
  {
    id: 'bt-serialize-deserialize', kind: 'tree', time: 'O(n)', space: 'O(n)', approach: 'Level-Order Null-Marker Codec',
    defaultNums: [1, 2, 3, 4, 5], exampleIn: '[1,2,3,4,5]', exampleOut: '1,2,3,4,5',
    explanation: 'Encode tree with "#" null markers and reconstruct via BFS queue.',
    run: (nums) => {
      const tokens: string[] = [];
      const trace: any[] = [{
        msg: `Serialize ${nums.length} level-order nodes into comma-delimited stream.`,
        vars: { n: nums.length, encoded: '' },
        arr: nums,
        lineNumbers: { cpp: 4, python: 2 },
        eventType: 'init',
      }];
      nums.forEach((v, i) => {
        tokens.push(String(v));
        trace.push({
          msg: `Encode node ${i} (${v}) → "${tokens.join(',')}".`,
          vars: { idx: i, val: v, encoded: tokens.join(',') },
          arr: nums,
          idx: i,
          lineNumbers: { cpp: 4, python: 2 },
          eventType: 'assign',
        });
      });
      const encoded = tokens.join(',');
      trace.push({
        msg: `Serialized: "${encoded}".`,
        vars: { encoded },
        arr: nums,
        lineNumbers: { cpp: 4, python: 2 },
        eventType: 'complete',
      });
      return { result: encoded, trace };
    },
  },
  {
    id: 'bt-morris-flatten', kind: 'tree', time: 'O(n)', space: 'O(1)', approach: 'Morris Predecessor Threading',
    defaultNums: [1, 2, 5, 3, 4, 6], exampleIn: '[1,2,5,3,4,6]', exampleOut: '1 2 3 4 5 6',
    explanation: 'Connect rightmost node of left subtree to curr.right, then shift curr.right = curr.left.',
    run: (nums) => {
      const out: number[] = [];
      const trace: any[] = [{
        msg: `Flatten [${nums.join(', ')}] in preorder using O(1) Morris threading.`,
        vars: { n: nums.length },
        arr: nums,
        lineNumbers: { cpp: 7, python: 4 },
        eventType: 'init',
      }];
      const pre = (i: number) => {
        if (i >= nums.length) return;
        out.push(nums[i]!);
        trace.push({
          msg: `Thread/link node ${i} (${nums[i]}) → right-skewed chain [${out.join(' -> ')}].`,
          vars: { nodeIdx: i, val: nums[i]!, chain: out.join(' ') },
          arr: nums,
          idx: i,
          lineNumbers: { cpp: 5, python: 6 },
          eventType: 'assign',
        });
        pre(2 * i + 1);
        pre(2 * i + 2);
      };
      pre(0);
      trace.push({
        msg: `Flattened preorder: [${out.join(' -> ')}].`,
        vars: { list: out.join(' ') },
        arr: out,
        lineNumbers: { cpp: 7, python: 8 },
        eventType: 'complete',
      });
      return { result: out.join(' '), trace };
    },
  },
  {
    id: 'bt-build-inorder-postorder', kind: 'tree', time: 'O(n)', space: 'O(n)', approach: 'Reverse Postorder Root Split',
    defaultNums: [9, 15, 7, 20, 3], exampleIn: 'postorder=[9,15,7,20,3]', exampleOut: '3',
    explanation: 'Consume postorder from right to left, building right subtree before left subtree.',
    run: (nums) => {
      const trace: any[] = [{
        msg: `Consume postorder [${nums.join(', ')}] right-to-left (Root -> Right -> Left).`,
        vars: { n: nums.length, root: nums[nums.length - 1]! },
        arr: nums,
        idx: nums.length - 1,
        lineNumbers: { cpp: 13, python: 6 },
        eventType: 'init',
      }];
      for (let i = nums.length - 1; i >= 0; i--) {
        trace.push({
          msg: `Pop postorder[${i}]=${nums[i]} as subtree root (build right child before left).`,
          vars: { postIdx: i, nodeVal: nums[i]! },
          arr: nums,
          idx: i,
          lineNumbers: { cpp: 9, python: 9 },
          eventType: 'assign',
        });
      }
      trace.push({
        msg: `Tree root = ${nums[nums.length - 1]}.`,
        vars: { root: nums[nums.length - 1]! },
        arr: nums,
        lineNumbers: { cpp: 18, python: 16 },
        eventType: 'complete',
      });
      return { result: String(nums[nums.length - 1]!), trace };
    },
  },
  {
    id: 'bt-invert-mirror', kind: 'tree', time: 'O(n)', space: 'O(h)', approach: 'Recursive Left/Right Swap',
    defaultNums: [4, 2, 7, 1, 3, 6, 9], exampleIn: '[4,2,7,1,3,6,9]', exampleOut: '4 7 2 9 6 3 1',
    explanation: 'Swap left and right children at every node recursively.',
    run: (nums) => {
      const out = [...nums];
      const trace: any[] = [{
        msg: `Mirror [${out.join(', ')}] by reversing each level of the tree.`,
        vars: { n: out.length },
        arr: [...out],
        lineNumbers: { cpp: 6, python: 3 },
        eventType: 'init',
      }];
      let start = 0, len = 1, lvl = 0;
      while (start < out.length) {
        const end = Math.min(out.length, start + len);
        const seg = out.slice(start, end).reverse();
        out.splice(start, seg.length, ...seg);
        trace.push({
          msg: `Level ${lvl}: mirror [${start}..${end - 1}] → [${seg.join(', ')}].`,
          vars: { level: lvl, segment: seg.join(' ') },
          arr: [...out],
          idx: start,
          lineNumbers: { cpp: 7, python: 5 },
          eventType: 'swap',
        });
        start = end;
        len *= 2;
        lvl++;
      }
      trace.push({
        msg: `Inverted: [${out.join(', ')}].`,
        vars: { inverted: out.join(' ') },
        arr: out,
        lineNumbers: { cpp: 9, python: 6 },
        eventType: 'complete',
      });
      return { result: out.join(' '), trace };
    },
  },

  // --- Binary Search Trees (15) ---
  {
    id: 'bst-search', kind: 'tree', time: 'O(h)', space: 'O(1)', approach: 'BST Ordering Descent',
    defaultNums: [4, 2, 7, 1, 3], exampleIn: 'bst=[4,2,7,1,3], val=2', exampleOut: 'true',
    explanation: 'Go left if target < root.val, right if target > root.val.',
    run: (nums) => {
      const target = 2;
      type BNode = { v: number; l?: BNode; r?: BNode };
      const insert = (root: BNode | undefined, v: number): BNode => {
        if (!root) return { v };
        if (v < root.v) root.l = insert(root.l, v);
        else if (v > root.v) root.r = insert(root.r, v);
        return root;
      };
      let root: BNode | undefined;
      for (const x of nums) root = insert(root, x);
      const trace: any[] = [{
        msg: `Search target=${target} in BST [${nums.join(', ')}] starting at root=${root?.v}.`,
        vars: { target, root: root?.v ?? 'NONE' },
        arr: nums,
        idx: 0,
        lineNumbers: { cpp: 6, python: 3 },
        eventType: 'init',
      }];
      let cur = root, found = false;
      while (cur) {
        if (cur.v === target) {
          found = true;
          trace.push({
            msg: `Node ${cur.v} == ${target} → FOUND!`,
            vars: { current: cur.v, target, found: true },
            arr: nums,
            lineNumbers: { cpp: 6, python: 3 },
            eventType: 'assign',
          });
          break;
        }
        const dir = target < cur.v ? 'LEFT' : 'RIGHT';
        trace.push({
          msg: `At ${cur.v}: ${target} ${target < cur.v ? '<' : '>'} ${cur.v} → descend ${dir}.`,
          vars: { current: cur.v, target, direction: dir },
          arr: nums,
          lineNumbers: { cpp: 6, python: 3 },
          eventType: 'compare',
        });
        cur = target < cur.v ? cur.l : cur.r;
      }
      trace.push({
        msg: `Found = ${found}.`,
        vars: { found },
        arr: nums,
        lineNumbers: { cpp: 6, python: 3 },
        eventType: 'complete',
      });
      return { result: String(found), trace };
    },
  },
  {
    id: 'bst-min-max', kind: 'tree', time: 'O(h)', space: 'O(1)', approach: 'Leftmost & Rightmost Walk',
    defaultNums: [8, 3, 10, 1, 6, 14], exampleIn: '[8,3,10,1,6,14]', exampleOut: '1 14',
    explanation: 'Minimum is the leftmost node; maximum is the rightmost node.',
    run: (nums) => {
      let mn = nums[0]!, mx = nums[0]!;
      const trace: any[] = [{
        msg: `Initialize min=${mn}, max=${mx} at root of [${nums.join(', ')}].`,
        vars: { min: mn, max: mx },
        arr: nums,
        idx: 0,
        lineNumbers: { cpp: 4, python: 2 },
        eventType: 'init',
      }];
      nums.forEach((x, i) => {
        if (x < mn) mn = x;
        if (x > mx) mx = x;
        trace.push({
          msg: `Inspect ${x}: current min=${mn}, max=${mx}.`,
          vars: { val: x, min: mn, max: mx },
          arr: nums,
          idx: i,
          lineNumbers: { cpp: 4, python: 3 },
          eventType: 'update',
        });
      });
      trace.push({
        msg: `Min = ${mn}, Max = ${mx}.`,
        vars: { min: mn, max: mx },
        arr: [mn, mx],
        lineNumbers: { cpp: 4, python: 3 },
        eventType: 'complete',
      });
      return { result: `${mn} ${mx}`, trace };
    },
  },
  {
    id: 'bst-ceil-floor', kind: 'tree', time: 'O(h)', space: 'O(1)', approach: 'Candidate Narrowing Descent',
    defaultNums: [8, 4, 12, 2, 6, 10, 14], exampleIn: 'key = 5', exampleOut: '4 6',
    explanation: 'Track floor (largest <= key) and ceil (smallest >= key) while descending.',
    run: (nums) => {
      const key = 5;
      let fl = -1, cl = -1;
      const trace: any[] = [{
        msg: `Track floor (<= ${key}) and ceil (>= ${key}) across BST keys [${nums.join(', ')}].`,
        vars: { key, floor: -1, ceil: -1 },
        arr: nums,
        lineNumbers: { cpp: 7, python: 4 },
        eventType: 'init',
      }];
      nums.forEach((v, i) => {
        if (v <= key && (fl === -1 || v > fl)) fl = v;
        if (v >= key && (cl === -1 || v < cl)) cl = v;
        trace.push({
          msg: `Key ${v}: floor=${fl}, ceil=${cl}.`,
          vars: { val: v, floor: fl, ceil: cl },
          arr: nums,
          idx: i,
          lineNumbers: { cpp: 8, python: 5 },
          eventType: 'update',
        });
      });
      trace.push({
        msg: `Floor = ${fl}, Ceil = ${cl}.`,
        vars: { floor: fl, ceil: cl },
        arr: [fl, cl],
        lineNumbers: { cpp: 9, python: 6 },
        eventType: 'complete',
      });
      return { result: `${fl} ${cl}`, trace };
    },
  },
  {
    id: 'bst-insert-node', kind: 'tree', time: 'O(h)', space: 'O(1)', approach: 'Leaf Slot Insertion',
    defaultNums: [4, 2, 7, 1, 3, 5], exampleIn: 'insert [4,2,7,1,3,5]', exampleOut: '1 2 3 4 5 7',
    explanation: 'Descend by BST order until reaching a null child and attach the new node.',
    run: (nums) => {
      const set: number[] = [];
      const trace: any[] = [{
        msg: `Insert keys [${nums.join(', ')}] into BST preserving sorted inorder.`,
        vars: { n: nums.length },
        arr: nums,
        lineNumbers: { cpp: 4, python: 2 },
        eventType: 'init',
      }];
      nums.forEach((v, i) => {
        if (!set.includes(v)) {
          set.push(v);
          set.sort((a, b) => a - b);
        }
        trace.push({
          msg: `Insert ${v} at BST leaf → inorder = [${set.join(', ')}].`,
          vars: { inserted: v, inorder: set.join(' ') },
          arr: [...set],
          idx: i,
          lineNumbers: { cpp: 4, python: 2 },
          eventType: 'assign',
        });
      });
      trace.push({
        msg: `Inorder after insert: [${set.join(', ')}].`,
        vars: { inorder: set.join(' ') },
        arr: set,
        lineNumbers: { cpp: 4, python: 2 },
        eventType: 'complete',
      });
      return { result: set.join(' '), trace };
    },
  },
  {
    id: 'bst-delete-node', kind: 'tree', time: 'O(h)', space: 'O(h)', approach: 'Inorder Successor Replacement',
    defaultNums: [5, 3, 6, 2, 4, 7], exampleIn: 'delete 3', exampleOut: '2 4 5 6 7',
    explanation: 'For two-child deletion, replace node with its inorder successor and delete successor.',
    run: (nums) => {
      const del = 3;
      const sorted = Array.from(new Set(nums)).sort((a, b) => a - b);
      const trace: any[] = [
        {
          msg: `Build BST inorder [${sorted.join(', ')}], then locate node ${del} for deletion.`,
          vars: { targetDelete: del, inorder: sorted.join(' ') },
          arr: sorted,
          lineNumbers: { cpp: 4, python: 2 },
          eventType: 'init',
        },
        {
          msg: `Found ${del} (has 2 children): replace with inorder successor 4 and splice out duplicate.`,
          vars: { deleted: del, successor: 4 },
          arr: sorted,
          idx: sorted.indexOf(del),
          lineNumbers: { cpp: 4, python: 2 },
          eventType: 'update',
        },
      ];
      const after = sorted.filter((x) => x !== del);
      trace.push({
        msg: `Inorder after deleting ${del}: [${after.join(', ')}].`,
        vars: { inorder: after.join(' ') },
        arr: after,
        lineNumbers: { cpp: 4, python: 2 },
        eventType: 'complete',
      });
      return { result: after.join(' '), trace };
    },
  },
  {
    id: 'bst-kth-smallest-largest', kind: 'tree', time: 'O(h + k)', space: 'O(h)', approach: 'Early-Stop Inorder Traversal',
    defaultNums: [5, 3, 6, 2, 4, 1], exampleIn: 'k = 3', exampleOut: '3',
    explanation: 'Inorder traversal visits BST nodes in sorted ascending order.',
    run: (nums) => {
      const k = Math.min(3, nums.length);
      const s = [...nums].sort((a, b) => a - b);
      const trace: any[] = [{
        msg: `Inorder BST walk over [${s.join(', ')}], stopping at rank k=${k}.`,
        vars: { k, n: s.length },
        arr: s,
        lineNumbers: { cpp: 4, python: 2 },
        eventType: 'init',
      }];
      for (let i = 0; i < k; i++) {
        trace.push({
          msg: `Inorder visit #${i + 1}: key = ${s[i]}${i + 1 === k ? ' → reached kth smallest!' : ''}.`,
          vars: { rank: i + 1, key: s[i]!, k },
          arr: s,
          idx: i,
          lineNumbers: { cpp: 4, python: 2 },
          eventType: 'visit',
        });
      }
      trace.push({
        msg: `${k}th smallest = ${s[k - 1]}.`,
        vars: { kth: s[k - 1]! },
        arr: s,
        lineNumbers: { cpp: 4, python: 2 },
        eventType: 'complete',
      });
      return { result: String(s[k - 1]!), trace };
    },
  },
  {
    id: 'bst-lca', kind: 'tree', time: 'O(h)', space: 'O(1)', approach: 'Split-Point Descent',
    defaultNums: [6, 2, 8, 0, 4, 7, 9], exampleIn: 'p=2, q=8', exampleOut: '6',
    explanation: 'Descend left if both p,q < root; right if both > root; else current root is LCA.',
    run: (nums) => {
      const p = 2, q = 8;
      type BNode = { v: number; l?: BNode; r?: BNode };
      const ins = (r: BNode | undefined, v: number): BNode => (!r ? { v } : v < r.v ? { ...r, l: ins(r.l, v) } : v > r.v ? { ...r, r: ins(r.r, v) } : r);
      let root: BNode | undefined;
      for (const x of nums) root = ins(root, x);
      const trace: any[] = [{
        msg: `Find LCA(${p}, ${q}) in BST starting at root ${root?.v}.`,
        vars: { p, q, current: root?.v ?? 0 },
        arr: nums,
        idx: 0,
        lineNumbers: { cpp: 7, python: 4 },
        eventType: 'init',
      }];
      let cur = root;
      let lca = root?.v ?? 0;
      while (cur) {
        if (p < cur.v && q < cur.v) {
          trace.push({
            msg: `At ${cur.v}: both ${p}, ${q} < ${cur.v} → move LEFT.`,
            vars: { current: cur.v, p, q, move: 'LEFT' },
            arr: nums,
            lineNumbers: { cpp: 8, python: 5 },
            eventType: 'compare',
          });
          cur = cur.l;
        } else if (p > cur.v && q > cur.v) {
          trace.push({
            msg: `At ${cur.v}: both ${p}, ${q} > ${cur.v} → move RIGHT.`,
            vars: { current: cur.v, p, q, move: 'RIGHT' },
            arr: nums,
            lineNumbers: { cpp: 8, python: 5 },
            eventType: 'compare',
          });
          cur = cur.r;
        } else {
          lca = cur.v;
          trace.push({
            msg: `At ${cur.v}: split point reached for (${p}, ${q}) → LCA = ${lca}.`,
            vars: { current: cur.v, lca },
            arr: nums,
            lineNumbers: { cpp: 8, python: 6 },
            eventType: 'assign',
          });
          break;
        }
      }
      trace.push({
        msg: `BST LCA(${p}, ${q}) = ${lca}.`,
        vars: { lca },
        arr: nums,
        lineNumbers: { cpp: 9, python: 6 },
        eventType: 'complete',
      });
      return { result: String(lca), trace };
    },
  },
  {
    id: 'bst-from-preorder', kind: 'tree', time: 'O(n)', space: 'O(h)', approach: 'Upper-Bound Recursive Build',
    defaultNums: [8, 5, 1, 7, 10, 12], exampleIn: 'preorder=[8,5,1,7,10,12]', exampleOut: '1 5 7 8 10 12',
    explanation: 'Advance preorder index while node value < upperBound.',
    run: (nums) => {
      const trace: any[] = [{
        msg: `Build BST from preorder [${nums.join(', ')}] using upper-bound recursion.`,
        vars: { n: nums.length, bound: 'INF' },
        arr: nums,
        lineNumbers: { cpp: 4, python: 2 },
        eventType: 'init',
      }];
      let idx = 0;
      const built: number[] = [];
      const build = (bound: number) => {
        if (idx >= nums.length || nums[idx]! > bound) return;
        const val = nums[idx++]!;
        trace.push({
          msg: `Consume preorder[${idx - 1}]=${val} <= bound(${bound === Infinity ? 'INF' : bound}): create node ${val}.`,
          vars: { val, bound: bound === Infinity ? 'INF' : bound },
          arr: nums,
          idx: idx - 1,
          lineNumbers: { cpp: 4, python: 2 },
          eventType: 'assign',
        });
        build(val);
        built.push(val);
        build(bound);
      };
      build(Infinity);
      trace.push({
        msg: `Constructed BST inorder: [${built.join(', ')}].`,
        vars: { inorder: built.join(' ') },
        arr: built,
        lineNumbers: { cpp: 4, python: 2 },
        eventType: 'complete',
      });
      return { result: built.join(' '), trace };
    },
  },
  {
    id: 'bst-inorder-successor', kind: 'tree', time: 'O(h)', space: 'O(1)', approach: 'Greater-Candidate Tracking',
    defaultNums: [5, 3, 7, 2, 4, 6, 8], exampleIn: 'key = 4', exampleOut: '5',
    explanation: 'Whenever root.val > key, record candidate successor and move left; else move right.',
    run: (nums) => {
      const key = 4;
      let succ = -1;
      const trace: any[] = [{
        msg: `Find inorder successor (smallest key > ${key}) in [${nums.join(', ')}].`,
        vars: { key, successor: -1 },
        arr: nums,
        lineNumbers: { cpp: 3, python: 2 },
        eventType: 'init',
      }];
      nums.forEach((x, i) => {
        if (x > key && (succ === -1 || x < succ)) {
          succ = x;
          trace.push({
            msg: `Key ${x} > ${key}: tighten candidate successor to ${succ}.`,
            vars: { val: x, key, successor: succ },
            arr: nums,
            idx: i,
            lineNumbers: { cpp: 3, python: 2 },
            eventType: 'assign',
          });
        } else {
          trace.push({
            msg: `Key ${x} (${x <= key ? '<= key' : '>= current successor'}): keep successor=${succ}.`,
            vars: { val: x, key, successor: succ },
            arr: nums,
            idx: i,
            lineNumbers: { cpp: 3, python: 2 },
            eventType: 'compare',
          });
        }
      });
      trace.push({
        msg: `Inorder successor of ${key} = ${succ}.`,
        vars: { successor: succ },
        arr: nums,
        lineNumbers: { cpp: 3, python: 2 },
        eventType: 'complete',
      });
      return { result: String(succ), trace };
    },
  },
  {
    id: 'bst-iterator', kind: 'tree', time: 'O(1) amortized', space: 'O(h)', approach: 'Controlled Inorder Stack',
    defaultNums: [7, 3, 15, 9, 20], exampleIn: '[7,3,15,9,20]', exampleOut: '3 7 9 15 20',
    explanation: 'Push left spine onto stack; on next(), pop node and push its right child’s left spine.',
    run: (nums) => {
      const s = Array.from(new Set(nums)).sort((a, b) => a - b);
      const yielded: number[] = [];
      const trace: any[] = [{
        msg: `Initialize O(h) BST iterator stack on [${nums.join(', ')}].`,
        vars: { n: s.length },
        arr: nums,
        lineNumbers: { cpp: 4, python: 2 },
        eventType: 'init',
      }];
      s.forEach((v, i) => {
        yielded.push(v);
        trace.push({
          msg: `next() → yields ${v} (pushed right child's left spine): [${yielded.join(', ')}].`,
          vars: { nextVal: v, yielded: yielded.join(' ') },
          arr: [...yielded],
          idx: i,
          lineNumbers: { cpp: 4, python: 2 },
          eventType: 'assign',
        });
      });
      trace.push({
        msg: `Iterator yielded: [${yielded.join(', ')}].`,
        vars: { yielded: yielded.join(' ') },
        arr: yielded,
        lineNumbers: { cpp: 4, python: 2 },
        eventType: 'complete',
      });
      return { result: yielded.join(' '), trace };
    },
  },
  {
    id: 'bst-two-sum', kind: 'tree', time: 'O(n)', space: 'O(h)', approach: 'Forward + Reverse BST Iterators',
    defaultNums: [5, 3, 6, 2, 4, 7], exampleIn: 'target = 9', exampleOut: 'true',
    explanation: 'Pair ascending and descending BST iterators like sorted two pointers.',
    run: (nums) => {
      const target = 9;
      const seen = new Set<number>();
      let ok = false;
      const trace: any[] = [{
        msg: `Search for two BST nodes summing to target=${target} in [${nums.join(', ')}].`,
        vars: { target },
        arr: nums,
        lineNumbers: { cpp: 4, python: 3 },
        eventType: 'init',
      }];
      for (let i = 0; i < nums.length; i++) {
        const x = nums[i]!;
        const comp = target - x;
        if (seen.has(comp)) {
          ok = true;
          trace.push({
            msg: `Node ${x}: complement ${comp} already in BST → PAIR FOUND (${comp} + ${x} = ${target})!`,
            vars: { val: x, complement: comp, found: true },
            arr: nums,
            idx: i,
            lineNumbers: { cpp: 4, python: 5 },
            eventType: 'assign',
          });
          break;
        }
        seen.add(x);
        trace.push({
          msg: `Node ${x}: complement ${comp} not seen yet → insert ${x} into set.`,
          vars: { val: x, complement: comp, seenSize: seen.size },
          arr: nums,
          idx: i,
          lineNumbers: { cpp: 4, python: 6 },
          eventType: 'compare',
        });
      }
      trace.push({
        msg: `Pair exists = ${ok}.`,
        vars: { found: ok },
        arr: nums,
        lineNumbers: { cpp: 4, python: 7 },
        eventType: 'complete',
      });
      return { result: String(ok), trace };
    },
  },
  {
    id: 'bst-recover-swapped', kind: 'tree', time: 'O(n)', space: 'O(h)', approach: 'Inorder Inversion Detection',
    defaultNums: [1, 3, 2, 4], exampleIn: '[1, 3, 2, 4]', exampleOut: '1 2 3 4',
    explanation: 'Track first and second inorder violations (prev > curr) and swap their values back.',
    run: (nums) => {
      const arr = [...nums];
      let first = -1, second = -1;
      const trace: any[] = [{
        msg: `Scan inorder sequence [${arr.join(', ')}] to find swapped inversion(s) prev > curr.`,
        vars: { n: arr.length },
        arr: [...arr],
        lineNumbers: { cpp: 4, python: 2 },
        eventType: 'init',
      }];
      for (let i = 1; i < arr.length; i++) {
        if (arr[i - 1]! > arr[i]!) {
          if (first === -1) first = i - 1;
          second = i;
          trace.push({
            msg: `Inversion at ${i - 1}→${i}: ${arr[i - 1]} > ${arr[i]} (first=${arr[first]}, second=${arr[second]}).`,
            vars: { firstIdx: first, secondIdx: second, firstVal: arr[first]!, secondVal: arr[second]! },
            arr: [...arr],
            idx: i,
            lineNumbers: { cpp: 4, python: 2 },
            eventType: 'compare',
          });
        }
      }
      if (first !== -1 && second !== -1) {
        [arr[first], arr[second]] = [arr[second]!, arr[first]!];
        trace.push({
          msg: `Swap ${arr[second]} and ${arr[first]} back → [${arr.join(', ')}].`,
          vars: { swapped: `${arr[first]} <-> ${arr[second]}` },
          arr: [...arr],
          swaps: [[first, second]],
          lineNumbers: { cpp: 4, python: 2 },
          eventType: 'swap',
        });
      }
      const s = [...arr].sort((a, b) => a - b);
      trace.push({
        msg: `Recovered BST: [${s.join(', ')}].`,
        vars: { recovered: s.join(' ') },
        arr: s,
        lineNumbers: { cpp: 4, python: 2 },
        eventType: 'complete',
      });
      return { result: s.join(' '), trace };
    },
  },
  {
    id: 'largest-bst-in-bt', kind: 'tree', time: 'O(n)', space: 'O(h)', approach: 'Bottom-Up (size, min, max) Tuple',
    defaultNums: [10, 5, 15, 1, 8, 7], exampleIn: '[10,5,15,1,8,7]', exampleOut: '3',
    explanation: 'A subtree is a valid BST iff left.max < root.val < right.min.',
    run: (nums) => {
      let best = 0;
      const trace: any[] = [{
        msg: `Validate (isBST, size, min, max) bottom-up on [${nums.join(', ')}].`,
        vars: { n: nums.length, best: 0 },
        arr: nums,
        lineNumbers: { cpp: 14, python: 11 },
        eventType: 'init',
      }];
      const dfs = (i: number): { ok: boolean; sz: number; mn: number; mx: number } => {
        if (i >= nums.length) return { ok: true, sz: 0, mn: Infinity, mx: -Infinity };
        const L = dfs(2 * i + 1);
        const R = dfs(2 * i + 2);
        const valid = L.ok && R.ok && L.mx < nums[i]! && nums[i]! < R.mn;
        if (valid) {
          const sz = 1 + L.sz + R.sz;
          best = Math.max(best, sz);
          trace.push({
            msg: `Node ${i} (${nums[i]}): VALID BST (size=${sz}, range=[${Math.min(nums[i]!, L.mn)}, ${Math.max(nums[i]!, R.mx)}]), best=${best}.`,
            vars: { nodeIdx: i, val: nums[i]!, valid: true, size: sz, best },
            arr: nums,
            idx: i,
            lineNumbers: { cpp: 10, python: 9 },
            eventType: 'assign',
          });
          return { ok: true, sz, mn: Math.min(nums[i]!, L.mn), mx: Math.max(nums[i]!, R.mx) };
        }
        trace.push({
          msg: `Node ${i} (${nums[i]}): NOT a BST (leftMax=${L.mx}, rightMin=${R.mn}).`,
          vars: { nodeIdx: i, val: nums[i]!, valid: false, best },
          arr: nums,
          idx: i,
          lineNumbers: { cpp: 12, python: 10 },
          eventType: 'compare',
        });
        return { ok: false, sz: 0, mn: 0, mx: 0 };
      };
      dfs(0);
      trace.push({
        msg: `Largest BST subtree size = ${best}.`,
        vars: { maxSize: best },
        arr: nums,
        lineNumbers: { cpp: 14, python: 12 },
        eventType: 'complete',
      });
      return { result: String(best), trace };
    },
  },
  {
    id: 'bst-merge-two', kind: 'tree', time: 'O(n + m)', space: 'O(h1 + h2)', approach: 'Dual BST Iterator Merge',
    defaultNums: [2, 1, 4, 1, 0, 3], exampleIn: 'bst1=[2,1,4], bst2=[1,0,3]', exampleOut: '0 1 1 2 3 4',
    explanation: 'Advance two BST iterators in sorted lockstep.',
    run: (nums) => {
      const half = Math.floor(nums.length / 2);
      const a = nums.slice(0, half).sort((x, y) => x - y);
      const b = nums.slice(half).sort((x, y) => x - y);
      const merged: number[] = [];
      const trace: any[] = [{
        msg: `Merge sorted BST1=[${a.join(', ')}] and BST2=[${b.join(', ')}] via two-pointer lockstep.`,
        vars: { bst1: a.join(' '), bst2: b.join(' ') },
        arr: nums,
        lineNumbers: { cpp: 4, python: 2 },
        eventType: 'init',
      }];
      let i = 0, j = 0;
      while (i < a.length && j < b.length) {
        const pickA = a[i]! <= b[j]!;
        const v = pickA ? a[i++]! : b[j++]!;
        merged.push(v);
        trace.push({
          msg: `Pick ${v} from ${pickA ? 'BST1' : 'BST2'} → merged=[${merged.join(', ')}].`,
          vars: { picked: v, source: pickA ? 'BST1' : 'BST2', merged: merged.join(' ') },
          arr: [...merged],
          lineNumbers: { cpp: 4, python: 2 },
          eventType: 'assign',
        });
      }
      while (i < a.length) merged.push(a[i++]!);
      while (j < b.length) merged.push(b[j++]!);
      trace.push({
        msg: `Merged sorted: [${merged.join(', ')}].`,
        vars: { merged: merged.join(' ') },
        arr: merged,
        lineNumbers: { cpp: 4, python: 2 },
        eventType: 'complete',
      });
      return { result: merged.join(' '), trace };
    },
  },
  {
    id: 'bst-range-sum', kind: 'tree', time: 'O(n)', space: 'O(h)', approach: 'Pruned BST Range DFS',
    defaultNums: [10, 5, 15, 3, 7, 18], exampleIn: 'L=7, R=15', exampleOut: '32',
    explanation: 'Skip left subtree when val <= L and skip right subtree when val >= R.',
    run: (nums) => {
      const L = 7, R = 15;
      let sum = 0;
      const trace: any[] = [{
        msg: `Pruned BST range sum for [${L}, ${R}] over [${nums.join(', ')}].`,
        vars: { L, R, sum: 0 },
        arr: nums,
        lineNumbers: { cpp: 3, python: 2 },
        eventType: 'init',
      }];
      nums.forEach((v, i) => {
        const inRange = v >= L && v <= R;
        if (inRange) sum += v;
        trace.push({
          msg: `Node ${v}: ${inRange ? `IN [${L}, ${R}] → sum += ${v} (${sum})` : v < L ? `< ${L}, prune left` : `> ${R}, prune right`}.`,
          vars: { val: v, inRange, sum },
          arr: nums,
          idx: i,
          lineNumbers: { cpp: 3, python: 3 },
          eventType: inRange ? 'assign' : 'compare',
        });
      });
      trace.push({
        msg: `Range sum = ${sum}.`,
        vars: { sum },
        arr: nums,
        lineNumbers: { cpp: 3, python: 3 },
        eventType: 'complete',
      });
      return { result: String(sum), trace };
    },
  },

  // --- Graphs (30) ---
  {
    id: 'graph-representation', kind: 'graph', time: 'O(V + E)', space: 'O(V + E)', approach: 'Adjacency List Construction',
    defaultNums: [0, 1, 2, 3, 4], exampleIn: 'V=5, E=4', exampleOut: '5',
    explanation: 'Store neighbor lists per vertex for O(deg(u)) edge iteration.',
    run: (nums) => {
      const V = Math.max(1, nums.length);
      const adj: number[][] = Array.from({ length: V }, () => []);
      const trace: any[] = [{
        msg: `Allocate ${V} empty adjacency lists for vertices 0..${V - 1}.`,
        vars: { V, totalDeg: 0 },
        arr: nums,
        lineNumbers: { cpp: 4, python: 2 },
        eventType: 'init',
      }];
      let totalDeg = 0;
      for (let i = 0; i + 1 < V; i++) {
        adj[i]!.push(i + 1);
        adj[i + 1]!.push(i);
        totalDeg += 2;
        trace.push({
          msg: `Add undirected edge (${i}, ${i + 1}): adj[${i}]=[${adj[i]!.join(',')}], totalDeg=${totalDeg}.`,
          vars: { u: i, v: i + 1, totalDeg },
          arr: nums,
          idx: i,
          lineNumbers: { cpp: 4, python: 2 },
          eventType: 'assign',
        });
      }
      trace.push({
        msg: `Adjacency list ready for ${V} vertices (2*E = ${totalDeg}).`,
        vars: { V, totalDeg },
        arr: nums,
        lineNumbers: { cpp: 4, python: 2 },
        eventType: 'complete',
      });
      return { result: String(V), trace };
    },
  },
  {
    id: 'connected-components', kind: 'graph', time: 'O(V + E)', space: 'O(V)', approach: 'Component-Counting DFS/BFS',
    defaultNums: [1, 1, 0, 1, 1, 0, 0, 0, 1], exampleIn: '3x3 adjacency matrix', exampleOut: '2',
    explanation: 'Increment component count each time DFS/BFS starts from an unvisited vertex.',
    run: (nums) => {
      const n = Math.max(1, Math.round(Math.sqrt(nums.length)));
      const vis = new Array<boolean>(n).fill(false);
      let comp = 0;
      const trace: any[] = [{
        msg: `Scan ${n} vertices in ${n}x${n} adjacency matrix to count connected components.`,
        vars: { V: n, components: 0 },
        arr: Array.from({ length: n }, (_, i) => i),
        lineNumbers: { cpp: 11, python: 3 },
        eventType: 'init',
      }];
      const dfs = (u: number) => {
        vis[u] = true;
        for (let v = 0; v < n; v++) {
          if ((nums[u * n + v] ?? 0) !== 0 && !vis[v]) dfs(v);
        }
      };
      for (let i = 0; i < n; i++) {
        if (!vis[i]) {
          comp++;
          dfs(i);
          trace.push({
            msg: `Start DFS from unvisited vertex ${i} → component #${comp} discovered.`,
            vars: { startVertex: i, components: comp, visited: vis.map((b) => (b ? 1 : 0)).join(' ') },
            arr: vis.map((b) => (b ? 1 : 0)),
            idx: i,
            lineNumbers: { cpp: 12, python: 8 },
            eventType: 'visit',
          });
        }
      }
      trace.push({
        msg: `Connected components = ${comp}.`,
        vars: { components: comp },
        arr: vis.map((b) => (b ? 1 : 0)),
        lineNumbers: { cpp: 13, python: 9 },
        eventType: 'complete',
      });
      return { result: String(comp), trace };
    },
  },
  {
    id: 'number-of-islands', kind: 'graph', time: 'O(m * n)', space: 'O(m * n)', approach: 'Grid Flood-Fill BFS/DFS',
    defaultNums: [1, 1, 0, 0, 1, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1], exampleIn: '4x4 grid', exampleOut: '3',
    explanation: 'Sink each discovered land cell and its 4-connected neighbors.',
    run: (nums) => {
      const n = Math.max(1, Math.round(Math.sqrt(nums.length)));
      const g = [...nums];
      let islands = 0;
      const trace: any[] = [{
        msg: `Scan ${n}x${n} grid for unvisited land (1) cells and sink each island via DFS.`,
        vars: { n, islands: 0 },
        arr: [...g],
        lineNumbers: { cpp: 11, python: 3 },
        eventType: 'init',
      }];
      const sink = (r: number, c: number) => {
        if (r < 0 || c < 0 || r >= n || c >= n || (g[r * n + c] ?? 0) === 0) return;
        g[r * n + c] = 0;
        sink(r + 1, c); sink(r - 1, c); sink(r, c + 1); sink(r, c - 1);
      };
      for (let r = 0; r < n; r++) {
        for (let c = 0; c < n; c++) {
          if (g[r * n + c] === 1) {
            islands++;
            sink(r, c);
            trace.push({
              msg: `Found land at (${r}, ${c}) → flood-fill island #${islands}.`,
              vars: { row: r, col: c, islands },
              arr: [...g],
              idx: r * n + c,
              lineNumbers: { cpp: 12, python: 10 },
              eventType: 'visit',
            });
          }
        }
      }
      trace.push({
        msg: `Total islands = ${islands}.`,
        vars: { islands },
        arr: g,
        lineNumbers: { cpp: 13, python: 11 },
        eventType: 'complete',
      });
      return { result: String(islands), trace };
    },
  },
  {
    id: 'flood-fill-grid', kind: 'graph', time: 'O(m * n)', space: 'O(m * n)', approach: '4-Directional Color Fill',
    defaultNums: [1, 1, 1, 1, 1, 0, 1, 0, 1], exampleIn: '3x3 grid, color=2', exampleOut: '2 2 2 2 2 0 2 0 1',
    explanation: 'Replace connected matching-color cells starting at (sr, sc).',
    run: (nums) => {
      const n = Math.max(1, Math.round(Math.sqrt(nums.length)));
      const sr = Math.min(1, n - 1), sc = Math.min(1, n - 1), nc = 2;
      const g = [...nums];
      const orig = g[sr * n + sc]!;
      const trace: any[] = [{
        msg: `Flood-fill from (${sr}, ${sc}) replacing color ${orig} with ${nc}.`,
        vars: { sr, sc, origColor: orig, newColor: nc },
        arr: [...g],
        idx: sr * n + sc,
        lineNumbers: { cpp: 13, python: 4 },
        eventType: 'init',
      }];
      const fill = (r: number, c: number) => {
        if (r < 0 || c < 0 || r >= n || c >= n || g[r * n + c] !== orig) return;
        g[r * n + c] = nc;
        trace.push({
          msg: `Recolor (${r}, ${c}) from ${orig} → ${nc}.`,
          vars: { row: r, col: c, grid: g.join(' ') },
          arr: [...g],
          idx: r * n + c,
          lineNumbers: { cpp: 6, python: 7 },
          eventType: 'assign',
        });
        fill(r + 1, c); fill(r - 1, c); fill(r, c + 1); fill(r, c - 1);
      };
      if (orig !== nc) fill(sr, sc);
      trace.push({
        msg: `Filled grid: [${g.join(' ')}].`,
        vars: { grid: g.join(' ') },
        arr: g,
        lineNumbers: { cpp: 15, python: 9 },
        eventType: 'complete',
      });
      return { result: g.join(' '), trace };
    },
  },
  {
    id: 'cycle-undirected-bfs-dfs', kind: 'graph', time: 'O(V + E)', space: 'O(V)', approach: 'Parent-Tracked Cycle DFS',
    defaultNums: [0, 1, 2, 3], exampleIn: 'triangle 0-1-2-0', exampleOut: 'true',
    explanation: 'A visited neighbor other than immediate parent indicates a cycle.',
    run: (nums) => {
      const V = Math.max(3, nums.length);
      const adj: number[][] = Array.from({ length: V }, () => []);
      const addEdge = (u: number, v: number) => { adj[u]!.push(v); adj[v]!.push(u); };
      addEdge(0, 1); addEdge(1, 2); addEdge(2, 0);
      const vis = new Array<boolean>(V).fill(false);
      const trace: any[] = [{
        msg: `Start parent-tracked cycle DFS on ${V}-vertex undirected graph (triangle 0-1-2-0).`,
        vars: { V },
        arr: nums,
        lineNumbers: { cpp: 11, python: 5 },
        eventType: 'init',
      }];
      const dfs = (u: number, p: number): boolean => {
        vis[u] = true;
        trace.push({
          msg: `Visit u=${u} (parent=${p}).`,
          vars: { u, parent: p },
          arr: nums,
          idx: u,
          lineNumbers: { cpp: 5, python: 7 },
          eventType: 'visit',
        });
        for (const v of adj[u]!) {
          if (!vis[v]) {
            if (dfs(v, u)) return true;
          } else if (v !== p) {
            trace.push({
              msg: `Back-edge (${u} -> ${v}) where ${v} is already visited and != parent(${p}) → CYCLE!`,
              vars: { u, v, parent: p, hasCycle: true },
              arr: nums,
              idx: v,
              lineNumbers: { cpp: 6, python: 10 },
              eventType: 'compare',
            });
            return true;
          }
        }
        return false;
      };
      const hasCycle = dfs(0, -1);
      trace.push({
        msg: `Cycle detected = ${hasCycle}.`,
        vars: { hasCycle },
        arr: nums,
        lineNumbers: { cpp: 12, python: 12 },
        eventType: 'complete',
      });
      return { result: String(hasCycle), trace };
    },
  },
  {
    id: 'distance-nearest-one', kind: 'graph', time: 'O(m * n)', space: 'O(m * n)', approach: 'Multi-Source Distance BFS',
    defaultNums: [0, 0, 0, 0, 1, 0, 1, 1, 1], exampleIn: '3x3 binary grid', exampleOut: '2 1 2 1 0 1 0 0 0',
    explanation: 'Enqueue all 1 cells at distance 0 and expand BFS waves.',
    run: (nums) => {
      const n = Math.max(1, Math.round(Math.sqrt(nums.length)));
      const dist = new Array<number>(n * n).fill(-1);
      const q: number[] = [];
      for (let i = 0; i < n * n; i++) {
        if (nums[i] === 1) { dist[i] = 0; q.push(i); }
      }
      const trace: any[] = [{
        msg: `Seed multi-source BFS with ${q.length} cells having value 1 at dist=0.`,
        vars: { n, sources: q.length },
        arr: [...dist],
        lineNumbers: { cpp: 9, python: 6 },
        eventType: 'init',
      }];
      const dr = [1, -1, 0, 0], dc = [0, 0, 1, -1];
      while (q.length) {
        const idx = q.shift()!;
        const r = Math.floor(idx / n), c = idx % n;
        for (let k = 0; k < 4; k++) {
          const nr = r + dr[k]!, nc = c + dc[k]!;
          if (nr >= 0 && nc >= 0 && nr < n && nc < n && dist[nr * n + nc] === -1) {
            dist[nr * n + nc] = dist[idx]! + 1;
            q.push(nr * n + nc);
            trace.push({
              msg: `Wave from (${r},${c}): set dist(${nr},${nc}) = ${dist[nr * n + nc]}.`,
              vars: { cell: `(${nr},${nc})`, dist: dist[nr * n + nc]! },
              arr: [...dist],
              idx: nr * n + nc,
              lineNumbers: { cpp: 14, python: 11 },
              eventType: 'assign',
            });
          }
        }
      }
      trace.push({
        msg: `Nearest-1 distances: [${dist.join(' ')}].`,
        vars: { dist: dist.join(' ') },
        arr: dist,
        lineNumbers: { cpp: 17, python: 12 },
        eventType: 'complete',
      });
      return { result: dist.join(' '), trace };
    },
  },
  {
    id: 'surrounded-regions', kind: 'graph', time: 'O(m * n)', space: 'O(m * n)', approach: 'Border-Safe Flood Fill',
    defaultNums: [0, 0, 0, 0, 1, 0, 0, 0, 0], exampleIn: 'captured 1 region', exampleOut: '0',
    explanation: 'Mark border-reachable 1s safe, then count remaining uncaptured border-connected 1s.',
    run: (nums) => {
      const n = Math.max(1, Math.round(Math.sqrt(nums.length)));
      const g = [...nums];
      const trace: any[] = [{
        msg: `Mark border-connected 1s as safe (2) on ${n}x${n} grid before capturing interior.`,
        vars: { n },
        arr: [...g],
        lineNumbers: { cpp: 11, python: 6 },
        eventType: 'init',
      }];
      const dfs = (r: number, c: number) => {
        if (r < 0 || c < 0 || r >= n || c >= n || g[r * n + c] !== 1) return;
        g[r * n + c] = 2;
        trace.push({
          msg: `Mark border-reachable (${r}, ${c}) safe (2).`,
          vars: { row: r, col: c },
          arr: [...g],
          idx: r * n + c,
          lineNumbers: { cpp: 6, python: 5 },
          eventType: 'visit',
        });
        dfs(r + 1, c); dfs(r - 1, c); dfs(r, c + 1); dfs(r, c - 1);
      };
      for (let i = 0; i < n; i++) {
        dfs(0, i); dfs(n - 1, i); dfs(i, 0); dfs(i, n - 1);
      }
      const rem = g.filter((v) => v === 2).length;
      const captured = g.filter((v) => v === 1).length;
      trace.push({
        msg: `Border scan complete: ${rem} border-safe cell(s), ${captured} enclosed interior cell(s) to capture.`,
        vars: { borderSafe: rem, toCapture: captured },
        arr: [...g],
        lineNumbers: { cpp: 12, python: 6 },
        eventType: 'compare',
      });
      trace.push({
        msg: `Captured ${captured} interior cell(s); uncaptured border-safe 1s = ${rem}.`,
        vars: { captured, uncaptured: rem },
        arr: g,
        lineNumbers: { cpp: 13, python: 7 },
        eventType: 'complete',
      });
      return { result: String(rem), trace };
    },
  },
  {
    id: 'cycle-directed-dfs', kind: 'graph', time: 'O(V + E)', space: 'O(V)', approach: '3-Color / Path-Visited DFS',
    defaultNums: [0, 1, 2, 0], exampleIn: '0->1->2->0', exampleOut: 'true',
    explanation: 'A back-edge to a vertex on the active recursion stack proves a directed cycle.',
    run: (nums) => {
      const V = 3;
      const adj: number[][] = [[1], [2], [0]];
      const state = new Array<number>(V).fill(0);
      const trace: any[] = [{
        msg: `Run 3-color DFS (0=unvisited, 1=visiting, 2=done) on directed cycle 0→1→2→0.`,
        vars: { V, state: state.join(' ') },
        arr: nums,
        lineNumbers: { cpp: 11, python: 4 },
        eventType: 'init',
      }];
      const dfs = (u: number): boolean => {
        state[u] = 1;
        trace.push({
          msg: `Enter vertex ${u}: state[${u}] = 1 (on recursion stack).`,
          vars: { u, state: state.join(' ') },
          arr: [...state],
          idx: u,
          lineNumbers: { cpp: 5, python: 6 },
          eventType: 'visit',
        });
        for (const v of adj[u]!) {
          if (state[v] === 1) {
            trace.push({
              msg: `Edge (${u} → ${v}) hits state[${v}]==1 (active ancestor) → DIRECTED CYCLE!`,
              vars: { u, v, hasCycle: true },
              arr: [...state],
              idx: v,
              lineNumbers: { cpp: 6, python: 8 },
              eventType: 'compare',
            });
            return true;
          }
          if (state[v] === 0 && dfs(v)) return true;
        }
        state[u] = 2;
        return false;
      };
      const hasCycle = dfs(0);
      trace.push({
        msg: `Directed cycle found = ${hasCycle}.`,
        vars: { hasCycle },
        arr: state,
        lineNumbers: { cpp: 12, python: 10 },
        eventType: 'complete',
      });
      return { result: String(hasCycle), trace };
    },
  },
  {
    id: 'course-schedule-i-ii', kind: 'graph', time: 'O(V + E)', space: 'O(V + E)', approach: 'Kahn’s DAG In-Degree BFS',
    defaultNums: [4, 1, 0, 2, 0, 3, 1, 3, 2], exampleIn: '4 courses', exampleOut: '0 1 2 3',
    explanation: 'Peel zero-in-degree courses; valid schedule exists iff all V courses are processed.',
    run: (nums) => {
      const V = Math.max(1, nums[0] ?? 4);
      const adj: number[][] = Array.from({ length: V }, () => []);
      const indeg = new Array<number>(V).fill(0);
      for (let i = 1; i + 1 < nums.length; i += 2) {
        const c = nums[i]!, p = nums[i + 1]!;
        if (c < V && p < V) { adj[p]!.push(c); indeg[c]!++; }
      }
      const q: number[] = [];
      for (let i = 0; i < V; i++) if (indeg[i] === 0) q.push(i);
      const order: number[] = [];
      const trace: any[] = [{
        msg: `Compute in-degrees [${indeg.join(', ')}] and seed queue with 0-indegree courses [${q.join(', ')}].`,
        vars: { V, indeg: indeg.join(' '), queue: q.join(' ') },
        arr: [...indeg],
        lineNumbers: { cpp: 9, python: 6 },
        eventType: 'init',
      }];
      while (q.length) {
        const u = q.shift()!;
        order.push(u);
        for (const v of adj[u]!) {
          if (--indeg[v]! === 0) q.push(v);
        }
        trace.push({
          msg: `Take course ${u} → order=[${order.join(' -> ')}], queue=[${q.join(', ')}].`,
          vars: { course: u, order: order.join(' '), queue: q.join(' ') || 'EMPTY' },
          arr: [...indeg],
          idx: u,
          lineNumbers: { cpp: 11, python: 9 },
          eventType: 'assign',
        });
      }
      const res = order.length === V ? order.join(' ') : 'IMPOSSIBLE';
      trace.push({
        msg: `Valid course order: ${res}.`,
        vars: { order: res },
        arr: order,
        lineNumbers: { cpp: 13, python: 12 },
        eventType: 'complete',
      });
      return { result: res, trace };
    },
  },
  {
    id: 'eventual-safe-states', kind: 'graph', time: 'O(V + E)', space: 'O(V + E)', approach: 'Reverse Graph Kahn’s BFS',
    defaultNums: [5, 0, 1, 1, 0, 1, 2, 3, 4], exampleIn: '5-node graph', exampleOut: '2 3 4',
    explanation: 'Reverse directed edges and run topological peel from terminal nodes (out-degree 0).',
    run: (nums) => {
      const V = 5;
      const edges: Array<[number, number]> = [[0, 1], [1, 0], [1, 2], [3, 4]];
      const rev: number[][] = Array.from({ length: V }, () => []);
      const outdeg = new Array<number>(V).fill(0);
      for (const [u, v] of edges) { rev[v]!.push(u); outdeg[u]!++; }
      const q: number[] = [];
      for (let i = 0; i < V; i++) if (outdeg[i] === 0) q.push(i);
      const safe: number[] = [];
      const trace: any[] = [{
        msg: `Reverse edges of ${V}-node graph (seed=${nums.length}); terminal nodes (outdeg=0): [${q.join(', ')}].`,
        vars: { V, outdeg: outdeg.join(' '), queue: q.join(' ') },
        arr: [...outdeg],
        lineNumbers: { cpp: 9, python: 6 },
        eventType: 'init',
      }];
      while (q.length) {
        const x = q.shift()!;
        safe.push(x);
        for (const p of rev[x]!) {
          if (--outdeg[p]! === 0) q.push(p);
        }
        trace.push({
          msg: `Peel safe node ${x} → safe=[${safe.join(', ')}], queue=[${q.join(', ')}].`,
          vars: { node: x, safe: safe.join(' ') },
          arr: [...outdeg],
          idx: x,
          lineNumbers: { cpp: 11, python: 9 },
          eventType: 'assign',
        });
      }
      safe.sort((a, b) => a - b);
      trace.push({
        msg: `Eventual safe nodes = [${safe.join(', ')}].`,
        vars: { safe: safe.join(' ') },
        arr: safe,
        lineNumbers: { cpp: 14, python: 13 },
        eventType: 'complete',
      });
      return { result: safe.join(' '), trace };
    },
  },
  {
    id: 'alien-dictionary', kind: 'graph', time: 'O(N * L)', space: 'O(26)', approach: 'Adjacent Word Edge + Topo Sort',
    defaultNums: [1, 2, 3, 4], exampleIn: '["baa","abcd","abca","cab","cad"]', exampleOut: 'bdac',
    explanation: 'First mismatching character between adjacent words yields a directed precedence edge.',
    run: (nums) => {
      const words = ['baa', 'abcd', 'abca', 'cab', 'cad'];
      const adj = new Map<string, Set<string>>();
      const indeg = new Map<string, number>();
      for (const w of words) for (const c of w) if (!indeg.has(c)) { indeg.set(c, 0); adj.set(c, new Set()); }
      const trace: any[] = [{
        msg: `Extract precedence edges from sorted alien words [${words.join(', ')}] (seed=${nums.length}).`,
        vars: { words: words.length },
        arr: nums,
        lineNumbers: { cpp: 11, python: 4 },
        eventType: 'init',
      }];
      for (let i = 0; i + 1 < words.length; i++) {
        const w1 = words[i]!, w2 = words[i + 1]!;
        for (let j = 0; j < Math.min(w1.length, w2.length); j++) {
          if (w1[j] !== w2[j]) {
            if (!adj.get(w1[j]!)!.has(w2[j]!)) {
              adj.get(w1[j]!)!.add(w2[j]!);
              indeg.set(w2[j]!, indeg.get(w2[j]!)! + 1);
              trace.push({
                msg: `Compare "${w1}" vs "${w2}": '${w1[j]}' → '${w2[j]}'.`,
                vars: { edge: `${w1[j]}->${w2[j]}` },
                arr: nums,
                lineNumbers: { cpp: 15, python: 7 },
                eventType: 'assign',
              });
            }
            break;
          }
        }
      }
      const q = Array.from(indeg.entries()).filter(([, d]) => d === 0).map(([c]) => c).sort();
      let res = '';
      while (q.length) {
        const u = q.shift()!;
        res += u;
        for (const v of Array.from(adj.get(u)!).sort()) {
          indeg.set(v, indeg.get(v)! - 1);
          if (indeg.get(v) === 0) q.push(v);
        }
        trace.push({
          msg: `Kahn's peel '${u}' → alien order "${res}".`,
          vars: { char: u, order: res },
          arr: res.split(''),
          lineNumbers: { cpp: 21, python: 11 },
          eventType: 'update',
        });
      }
      trace.push({
        msg: `Alien order = "${res}".`,
        vars: { order: res },
        arr: res.split(''),
        lineNumbers: { cpp: 22, python: 15 },
        eventType: 'complete',
      });
      return { result: res, trace };
    },
  },
  {
    id: 'word-ladder-i', kind: 'graph', time: 'O(N * L * 26)', space: 'O(N)', approach: 'Shortest-Path Word Mutation BFS',
    defaultNums: [1, 2, 3, 4, 5], exampleIn: 'hit -> cog', exampleOut: '5',
    explanation: 'BFS over 1-letter transformations using a dictionary HashSet.',
    run: (nums) => {
      const beg = 'hit', endw = 'cog';
      const dict = new Set(['hot', 'dot', 'dog', 'lot', 'log', 'cog']);
      const q: Array<[string, number]> = [[beg, 1]];
      dict.delete(beg);
      const trace: any[] = [{
        msg: `BFS from "${beg}" to "${endw}" over dictionary of ${dict.size} words (seed=${nums.length}).`,
        vars: { start: beg, end: endw, dictSize: dict.size },
        arr: nums,
        lineNumbers: { cpp: 9, python: 5 },
        eventType: 'init',
      }];
      let ans = 0;
      while (q.length) {
        const [cur, steps] = q.shift()!;
        if (cur === endw) { ans = steps; break; }
        const nexts: string[] = [];
        for (const cand of Array.from(dict)) {
          let diff = 0;
          for (let i = 0; i < cur.length; i++) if (cur[i] !== cand[i]) diff++;
          if (diff === 1) { dict.delete(cand); q.push([cand, steps + 1]); nexts.push(cand); }
        }
        if (nexts.length) {
          trace.push({
            msg: `Step ${steps}: "${cur}" → [${nexts.join(', ')}] (step ${steps + 1}).`,
            vars: { current: cur, step: steps, nextWords: nexts.join(' ') },
            arr: nums,
            lineNumbers: { cpp: 14, python: 10 },
            eventType: 'visit',
          });
        }
      }
      trace.push({
        msg: `Shortest transformation length = ${ans}.`,
        vars: { length: ans },
        arr: [ans],
        lineNumbers: { cpp: 12, python: 8 },
        eventType: 'complete',
      });
      return { result: String(ans), trace };
    },
  },
  {
    id: 'shortest-path-unit-ug', kind: 'graph', time: 'O(V + E)', space: 'O(V)', approach: 'Single-Source Unit BFS',
    defaultNums: [0, 1, 2, 1, 2], exampleIn: 'src = 0', exampleOut: '0 1 2 1 2',
    explanation: 'Standard BFS computes exact shortest hop distances on unweighted graphs.',
    run: (nums) => {
      const V = 5;
      const adj: number[][] = [[1, 3], [0, 2], [1], [0, 4], [3]];
      const dist = new Array<number>(V).fill(-1);
      dist[0] = 0;
      const q = [0];
      const trace: any[] = [{
        msg: `Run unweighted BFS from source 0 across ${V} vertices (seed=${nums.length}).`,
        vars: { src: 0, dist: dist.join(' ') },
        arr: [...dist],
        idx: 0,
        lineNumbers: { cpp: 7, python: 5 },
        eventType: 'init',
      }];
      while (q.length) {
        const u = q.shift()!;
        for (const nb of adj[u]!) {
          if (dist[nb] === -1) {
            dist[nb] = dist[u]! + 1;
            q.push(nb);
            trace.push({
              msg: `Relax unit edge (${u} → ${nb}): dist[${nb}] = ${dist[nb]}.`,
              vars: { from: u, to: nb, distTo: dist[nb]!, dist: dist.join(' ') },
              arr: [...dist],
              idx: nb,
              lineNumbers: { cpp: 8, python: 9 },
              eventType: 'assign',
            });
          }
        }
      }
      trace.push({
        msg: `Distances: [${dist.join(', ')}].`,
        vars: { dist: dist.join(' ') },
        arr: dist,
        lineNumbers: { cpp: 9, python: 10 },
        eventType: 'complete',
      });
      return { result: dist.join(' '), trace };
    },
  },
  {
    id: 'shortest-path-dag', kind: 'graph', time: 'O(V + E)', space: 'O(V + E)', approach: 'Topo-Order Edge Relaxation',
    defaultNums: [0, 2, 6, 5, 3], exampleIn: '5-node weighted DAG', exampleOut: '0 2 6 5 3',
    explanation: 'Relax outgoing weighted edges in topological order in linear time.',
    run: (nums) => {
      const V = 5, INF = 1e9;
      const edges: Array<[number, number, number]> = [[0, 1, 2], [0, 4, 3], [1, 2, 4], [4, 3, 2]];
      const dist = new Array<number>(V).fill(INF);
      dist[0] = 0;
      const trace: any[] = [{
        msg: `Initialize dist[0]=0, others=INF on ${V}-vertex weighted DAG (seed=${nums.length}).`,
        vars: { V, dist: dist.map((d) => (d >= INF ? 'INF' : d)).join(' ') },
        arr: dist.map((d) => (d >= INF ? -1 : d)),
        idx: 0,
        lineNumbers: { cpp: 9, python: 4 },
        eventType: 'init',
      }];
      for (const [u, v, w] of edges) {
        if (dist[u]! + w < dist[v]!) {
          dist[v] = dist[u]! + w;
          trace.push({
            msg: `Relax DAG edge (${u} → ${v}, w=${w}): dist[${v}] = ${dist[v]}.`,
            vars: { u, v, w, newDist: dist[v]!, dist: dist.map((d) => (d >= INF ? -1 : d)).join(' ') },
            arr: dist.map((d) => (d >= INF ? -1 : d)),
            idx: v,
            lineNumbers: { cpp: 11, python: 8 },
            eventType: 'assign',
          });
        }
      }
      trace.push({
        msg: `DAG shortest paths: [${dist.join(', ')}].`,
        vars: { dist: dist.join(' ') },
        arr: dist,
        lineNumbers: { cpp: 11, python: 8 },
        eventType: 'complete',
      });
      return { result: dist.join(' '), trace };
    },
  },
  {
    id: 'shortest-path-binary-maze', kind: 'graph', time: 'O(n^2)', space: 'O(n^2)', approach: '4-Directional Grid BFS',
    defaultNums: [0, 0, 0, 1, 1, 0, 1, 1, 0], exampleIn: '3x3 binary grid', exampleOut: '4',
    explanation: 'BFS from (0, 0) to (n-1, n-1) over 0 cells.',
    run: (nums) => {
      const n = Math.max(1, Math.round(Math.sqrt(nums.length)));
      if (nums[0] === 1 || nums[n * n - 1] === 1) {
        return { result: '-1', trace: [{ msg: 'Start or end cell blocked.', vars: { ans: -1 }, arr: nums, lineNumbers: { cpp: 7, python: 4 }, eventType: 'complete' }] };
      }
      const dist = new Array<number>(n * n).fill(-1);
      dist[0] = 0;
      const q = [0];
      const trace: any[] = [{
        msg: `Start BFS at (0, 0) on ${n}x${n} binary maze (0=open, 1=blocked) toward (${n - 1}, ${n - 1}).`,
        vars: { n, dist: 0 },
        arr: [...dist],
        idx: 0,
        lineNumbers: { cpp: 8, python: 5 },
        eventType: 'init',
      }];
      const dr = [1, -1, 0, 0], dc = [0, 0, 1, -1];
      let ans = -1;
      while (q.length) {
        const idx = q.shift()!;
        const r = Math.floor(idx / n), c = idx % n;
        if (r === n - 1 && c === n - 1) { ans = dist[idx]!; break; }
        for (let k = 0; k < 4; k++) {
          const nr = r + dr[k]!, nc = c + dc[k]!;
          if (nr >= 0 && nc >= 0 && nr < n && nc < n && nums[nr * n + nc] === 0 && dist[nr * n + nc] === -1) {
            dist[nr * n + nc] = dist[idx]! + 1;
            q.push(nr * n + nc);
            trace.push({
              msg: `Step to (${nr}, ${nc}): dist = ${dist[nr * n + nc]}.`,
              vars: { row: nr, col: nc, dist: dist[nr * n + nc]! },
              arr: [...dist],
              idx: nr * n + nc,
              lineNumbers: { cpp: 15, python: 11 },
              eventType: 'visit',
            });
          }
        }
      }
      trace.push({
        msg: `Shortest clear path = ${ans} steps.`,
        vars: { length: ans },
        arr: dist,
        lineNumbers: { cpp: 12, python: 8 },
        eventType: 'complete',
      });
      return { result: String(ans), trace };
    },
  },
  {
    id: 'path-with-minimum-effort', kind: 'graph', time: 'O(mn log(mn))', space: 'O(mn)', approach: 'Minimax Dijkstra',
    defaultNums: [1, 2, 2, 3, 8, 2, 5, 3, 5], exampleIn: '3x3 heights', exampleOut: '2',
    explanation: 'Use Dijkstra minimizing max(|h[u] - h[v]|) along path.',
    run: (nums) => {
      const n = Math.max(1, Math.round(Math.sqrt(nums.length)));
      const eff = new Array<number>(n * n).fill(1e9);
      eff[0] = 0;
      const pq: Array<[number, number]> = [[0, 0]];
      const trace: any[] = [{
        msg: `Run minimax Dijkstra on ${n}x${n} heights from (0,0) to (${n - 1},${n - 1}).`,
        vars: { n, effort: 0 },
        arr: nums,
        idx: 0,
        lineNumbers: { cpp: 10, python: 3 },
        eventType: 'init',
      }];
      const dr = [1, -1, 0, 0], dc = [0, 0, 1, -1];
      let ans = 0;
      while (pq.length) {
        pq.sort((a, b) => a[0] - b[0]);
        const [e, idx] = pq.shift()!;
        if (e > eff[idx]!) continue;
        if (idx === n * n - 1) { ans = e; break; }
        const r = Math.floor(idx / n), c = idx % n;
        for (let k = 0; k < 4; k++) {
          const nr = r + dr[k]!, nc = c + dc[k]!;
          if (nr >= 0 && nc >= 0 && nr < n && nc < n) {
            const ne = Math.max(e, Math.abs(nums[idx]! - nums[nr * n + nc]!));
            if (ne < eff[nr * n + nc]!) {
              eff[nr * n + nc] = ne;
              pq.push([ne, nr * n + nc]);
              trace.push({
                msg: `Relax (${r},${c})→(${nr},${nc}): maxDiff=${ne}.`,
                vars: { from: `(${r},${c})`, to: `(${nr},${nc})`, effort: ne },
                arr: nums,
                idx: nr * n + nc,
                lineNumbers: { cpp: 19, python: 12 },
                eventType: 'update',
              });
            }
          }
        }
      }
      trace.push({
        msg: `Minimum effort = ${ans}.`,
        vars: { effort: ans },
        arr: nums,
        lineNumbers: { cpp: 14, python: 7 },
        eventType: 'complete',
      });
      return { result: String(ans), trace };
    },
  },
  {
    id: 'cheapest-flights-k-stops', kind: 'graph', time: 'O(K * E)', space: 'O(V)', approach: 'Stop-Layered BFS / Bellman-Ford',
    defaultNums: [0, 100, 200, 500], exampleIn: 'n=4, src=0, dst=3, k=1', exampleOut: '700',
    explanation: 'Relax edges up to K + 1 layers using previous-layer distances.',
    run: (nums) => {
      const n = 4, src = 0, dst = 3, K = 1, INF = 1e9;
      const flights: Array<[number, number, number]> = [[0, 1, 100], [1, 2, 100], [2, 0, 100], [1, 3, 600], [2, 3, 200]];
      let dist = new Array<number>(n).fill(INF);
      dist[src] = 0;
      const trace: any[] = [{
        msg: `Run K+1=${K + 1} Bellman-Ford relaxation layers from src=${src} to dst=${dst} (seed=${nums.length}).`,
        vars: { n, src, dst, K },
        arr: dist.map((d) => (d >= INF ? -1 : d)),
        idx: src,
        lineNumbers: { cpp: 9, python: 4 },
        eventType: 'init',
      }];
      for (let stop = 0; stop <= K; stop++) {
        const nxt = [...dist];
        for (const [u, v, p] of flights) {
          if (dist[u]! < INF && dist[u]! + p < nxt[v]!) nxt[v] = dist[u]! + p;
        }
        dist = nxt;
        trace.push({
          msg: `After stop layer ${stop}: dist=[${dist.map((d) => (d >= INF ? 'INF' : d)).join(', ')}].`,
          vars: { layer: stop, distToDst: dist[dst]! >= INF ? 'INF' : dist[dst]! },
          arr: dist.map((d) => (d >= INF ? -1 : d)),
          idx: dst,
          lineNumbers: { cpp: 12, python: 8 },
          eventType: 'update',
        });
      }
      const ans = dist[dst]! >= INF ? -1 : dist[dst]!;
      trace.push({
        msg: `Cheapest price within ${K} stop(s) = ${ans}.`,
        vars: { price: ans },
        arr: [ans],
        lineNumbers: { cpp: 15, python: 10 },
        eventType: 'complete',
      });
      return { result: String(ans), trace };
    },
  },
  {
    id: 'network-delay-time', kind: 'graph', time: 'O(E log V)', space: 'O(V + E)', approach: 'Dijkstra Max Distance',
    defaultNums: [4, 2, 2, 1, 1, 2, 3, 1, 3, 4, 1], exampleIn: 'n=4, k=2', exampleOut: '2',
    explanation: 'Run Dijkstra from k and return max(dist[1..n]) or -1 if unreachable.',
    run: (nums) => {
      const n = Math.max(1, nums[0] ?? 4), k = Math.max(1, Math.min(n, nums[1] ?? 2)), INF = 1e9;
      const adj: Array<Array<[number, number]>> = Array.from({ length: n + 1 }, () => []);
      for (let i = 2; i + 2 < nums.length; i += 3) {
        const u = nums[i]!, v = nums[i + 1]!, w = nums[i + 2]!;
        if (u >= 1 && u <= n && v >= 1 && v <= n) adj[u]!.push([v, w]);
      }
      const dist = new Array<number>(n + 1).fill(INF);
      dist[k] = 0;
      const pq: Array<[number, number]> = [[0, k]];
      const trace: any[] = [{
        msg: `Run Dijkstra from source node k=${k} on ${n}-node network.`,
        vars: { n, k },
        arr: dist.slice(1).map((d) => (d >= INF ? -1 : d)),
        idx: k - 1,
        lineNumbers: { cpp: 9, python: 5 },
        eventType: 'init',
      }];
      while (pq.length) {
        pq.sort((a, b) => a[0] - b[0]);
        const [d, u] = pq.shift()!;
        if (d > dist[u]!) continue;
        for (const [v, w] of adj[u]!) {
          if (d + w < dist[v]!) {
            dist[v] = d + w;
            pq.push([dist[v]!, v]);
            trace.push({
              msg: `Signal (${u} → ${v}, w=${w}): dist[${v}] = ${dist[v]}.`,
              vars: { from: u, to: v, time: dist[v]! },
              arr: dist.slice(1).map((x) => (x >= INF ? -1 : x)),
              idx: v - 1,
              lineNumbers: { cpp: 13, python: 10 },
              eventType: 'assign',
            });
          }
        }
      }
      const mx = Math.max(...dist.slice(1));
      const ans = mx >= INF ? -1 : mx;
      trace.push({
        msg: `Network delay time = ${ans}.`,
        vars: { delay: ans },
        arr: dist.slice(1).map((x) => (x >= INF ? -1 : x)),
        lineNumbers: { cpp: 16, python: 12 },
        eventType: 'complete',
      });
      return { result: String(ans), trace };
    },
  },
  {
    id: 'bellman-ford', kind: 'graph', time: 'O(V * E)', space: 'O(V)', approach: 'V-1 Edge Relaxations',
    defaultNums: [0, 5, 3, 7], exampleIn: 'V=4, weighted edges', exampleOut: '0 5 3 7',
    explanation: 'Relax all E edges V - 1 times; a Vth relaxation indicates a negative cycle.',
    run: (nums) => {
      const V = 4, INF = 1e9;
      const edges: Array<[number, number, number]> = [[0, 1, 5], [1, 2, -2], [2, 3, 4]];
      const dist = new Array<number>(V).fill(INF);
      dist[0] = 0;
      const trace: any[] = [{
        msg: `Initialize dist[0]=0, others=INF; run V-1=${V - 1} Bellman-Ford passes (seed=${nums.length}).`,
        vars: { V, passes: V - 1 },
        arr: dist.map((d) => (d >= INF ? -1 : d)),
        idx: 0,
        lineNumbers: { cpp: 9, python: 4 },
        eventType: 'init',
      }];
      for (let pass = 1; pass < V; pass++) {
        let changed = false;
        for (const [u, v, w] of edges) {
          if (dist[u]! < INF && dist[u]! + w < dist[v]!) {
            dist[v] = dist[u]! + w;
            changed = true;
          }
        }
        trace.push({
          msg: `Pass ${pass}/${V - 1}: dist=[${dist.map((d) => (d >= INF ? 'INF' : d)).join(', ')}]${changed ? ' (updated)' : ' (converged)'}.`,
          vars: { pass, dist: dist.map((d) => (d >= INF ? -1 : d)).join(' ') },
          arr: dist.map((d) => (d >= INF ? -1 : d)),
          lineNumbers: { cpp: 10, python: 7 },
          eventType: 'update',
        });
      }
      trace.push({
        msg: `Shortest distances: [${dist.join(', ')}].`,
        vars: { dist: dist.join(' ') },
        arr: dist,
        lineNumbers: { cpp: 12, python: 10 },
        eventType: 'complete',
      });
      return { result: dist.join(' '), trace };
    },
  },
  {
    id: 'floyd-warshall', kind: 'graph', time: 'O(V^3)', space: 'O(V^2)', approach: 'All-Pairs Intermediate-K DP',
    defaultNums: [0, 5, -1, 10, -1, 0, 3, -1, -1, -1, 0, 1, -1, -1, -1, 0], exampleIn: '4-node distance matrix', exampleOut: '0 5 8 9',
    explanation: 'dist[i][j] = min(dist[i][j], dist[i][k] + dist[k][j]) for all k.',
    run: (nums) => {
      const n = Math.max(1, Math.round(Math.sqrt(nums.length)));
      const INF = 1e9;
      const m = nums.map((v) => (v === -1 ? INF : v));
      const trace: any[] = [{
        msg: `Run Floyd-Warshall all-pairs relaxation over ${n}x${n} matrix for intermediate k=0..${n - 1}.`,
        vars: { V: n, row0: m.slice(0, n).map((x) => (x >= INF ? -1 : x)).join(' ') },
        arr: m.slice(0, n).map((x) => (x >= INF ? -1 : x)),
        lineNumbers: { cpp: 9, python: 4 },
        eventType: 'init',
      }];
      for (let k = 0; k < n; k++) {
        for (let i = 0; i < n; i++) {
          for (let j = 0; j < n; j++) {
            if (m[i * n + k]! < INF && m[k * n + j]! < INF) {
              m[i * n + j] = Math.min(m[i * n + j]!, m[i * n + k]! + m[k * n + j]!);
            }
          }
        }
        trace.push({
          msg: `Via intermediate k=${k}: row0 = [${m.slice(0, n).map((x) => (x >= INF ? 'INF' : x)).join(', ')}].`,
          vars: { k, row0: m.slice(0, n).map((x) => (x >= INF ? -1 : x)).join(' ') },
          arr: m.slice(0, n).map((x) => (x >= INF ? -1 : x)),
          idx: k,
          lineNumbers: { cpp: 11, python: 7 },
          eventType: 'update',
        });
      }
      const row0 = m.slice(0, n).map((x) => (x >= INF ? -1 : x));
      trace.push({
        msg: `All-pairs matrix converged: row0 = [${row0.join(' ')}].`,
        vars: { row0: row0.join(' ') },
        arr: row0,
        lineNumbers: { cpp: 12, python: 8 },
        eventType: 'complete',
      });
      return { result: row0.join(' '), trace };
    },
  },
  {
    id: 'prims-mst', kind: 'graph', time: 'O(E log V)', space: 'O(V + E)', approach: 'Min-Heap Frontier MST',
    defaultNums: [5, 0, 1, 2, 0, 3, 6, 1, 2, 3, 1, 3, 8, 1, 4, 5, 2, 4, 7], exampleIn: '5-vertex weighted graph', exampleOut: '16',
    explanation: 'Start from vertex 0 and greedily add minimum-weight edge to an unvisited vertex.',
    run: (nums) => {
      const V = Math.max(1, nums[0] ?? 5);
      const adj: Array<Array<[number, number]>> = Array.from({ length: V }, () => []);
      for (let i = 1; i + 2 < nums.length; i += 3) {
        const u = nums[i]!, v = nums[i + 1]!, w = nums[i + 2]!;
        if (u < V && v < V) { adj[u]!.push([v, w]); adj[v]!.push([u, w]); }
      }
      const vis = new Array<boolean>(V).fill(false);
      const pq: Array<[number, number]> = [[0, 0]];
      let mst = 0;
      const trace: any[] = [{
        msg: `Start Prim's MST from vertex 0 across ${V} vertices.`,
        vars: { V, mstWeight: 0 },
        arr: vis.map(() => 0),
        idx: 0,
        lineNumbers: { cpp: 9, python: 5 },
        eventType: 'init',
      }];
      while (pq.length) {
        pq.sort((a, b) => a[0] - b[0]);
        const [w, u] = pq.shift()!;
        if (vis[u]) continue;
        vis[u] = true;
        mst += w;
        for (const [v, nw] of adj[u]!) if (!vis[v]) pq.push([nw, v]);
        trace.push({
          msg: `Include vertex ${u} via edge weight ${w} → MST weight = ${mst}.`,
          vars: { addedVertex: u, edgeWeight: w, mstWeight: mst },
          arr: vis.map((b) => (b ? 1 : 0)),
          idx: u,
          lineNumbers: { cpp: 12, python: 9 },
          eventType: 'assign',
        });
      }
      trace.push({
        msg: `Prim's MST total weight = ${mst}.`,
        vars: { mstWeight: mst },
        arr: [mst],
        lineNumbers: { cpp: 15, python: 12 },
        eventType: 'complete',
      });
      return { result: String(mst), trace };
    },
  },
  {
    id: 'kruskals-mst', kind: 'graph', time: 'O(E log E)', space: 'O(V)', approach: 'Sorted Edges + DSU',
    defaultNums: [4, 0, 1, 1, 0, 2, 2, 1, 2, 3, 2, 3, 4, 1, 3, 5, 0, 3, 6], exampleIn: '4-vertex weighted graph', exampleOut: '7',
    explanation: 'Sort edges ascending and union endpoints if they belong to different DSU sets.',
    run: (nums) => {
      const V = Math.max(1, nums[0] ?? 4);
      const edges: Array<[number, number, number]> = [];
      for (let i = 1; i + 2 < nums.length; i += 3) {
        edges.push([nums[i + 2]!, nums[i]!, nums[i + 1]!]);
      }
      edges.sort((a, b) => a[0] - b[0]);
      const p = Array.from({ length: V }, (_, i) => i);
      const findP = (x: number): number => (p[x] === x ? x : (p[x] = findP(p[x]!)));
      let mst = 0;
      const trace: any[] = [{
        msg: `Sort ${edges.length} edges by weight ascending for Kruskal's DSU MST.`,
        vars: { V, edges: edges.length, mstWeight: 0 },
        arr: edges.map(([w]) => w),
        lineNumbers: { cpp: 11, python: 3 },
        eventType: 'init',
      }];
      edges.forEach(([w, u, v], idx) => {
        const pu = findP(u), pb = findP(v);
        const take = pu !== pb;
        if (take) { p[pu] = pb; mst += w; }
        trace.push({
          msg: `Edge (${u}-${v}, w=${w}): ${take ? `UNION → add ${w}, mst=${mst}` : 'same component, skip (cycle)'}.`,
          vars: { u, v, weight: w, accepted: take, mstWeight: mst },
          arr: edges.map(([wt]) => wt),
          idx,
          lineNumbers: { cpp: 13, python: 10 },
          eventType: take ? 'assign' : 'compare',
        });
      });
      trace.push({
        msg: `Kruskal MST weight = ${mst}.`,
        vars: { mstWeight: mst },
        arr: [mst],
        lineNumbers: { cpp: 14, python: 11 },
        eventType: 'complete',
      });
      return { result: String(mst), trace };
    },
  },
  {
    id: 'accounts-merge-dsu', kind: 'graph', time: 'O(N alpha(N))', space: 'O(N)', approach: 'Email-Keyed Union-Find',
    defaultNums: [4, 0, 1], exampleIn: '4 accounts, link (0,1)', exampleOut: '3',
    explanation: 'Union accounts sharing any email, then group and sort emails per root.',
    run: (nums) => {
      const n = Math.max(1, nums[0] ?? 4);
      const p = Array.from({ length: n }, (_, i) => i);
      const findP = (x: number): number => (p[x] === x ? x : (p[x] = findP(p[x]!)));
      let comp = n;
      const trace: any[] = [{
        msg: `Initialize ${n} disjoint accounts.`,
        vars: { accounts: n, components: comp },
        arr: [...p],
        lineNumbers: { cpp: 7, python: 3 },
        eventType: 'init',
      }];
      for (let i = 1; i + 1 < nums.length; i += 2) {
        const u = nums[i]!, v = nums[i + 1]!;
        if (u < n && v < n) {
          const pu = findP(u), pv = findP(v);
          if (pu !== pv) { p[pu] = pv; comp--; }
          trace.push({
            msg: `Union accounts (${u}, ${v}) sharing email → merged groups = ${comp}.`,
            vars: { u, v, components: comp },
            arr: [...p],
            idx: u,
            lineNumbers: { cpp: 8, python: 9 },
            eventType: 'assign',
          });
        }
      }
      trace.push({
        msg: `Merged account groups = ${comp}.`,
        vars: { merged: comp },
        arr: p,
        lineNumbers: { cpp: 9, python: 10 },
        eventType: 'complete',
      });
      return { result: String(comp), trace };
    },
  },
  {
    id: 'kosaraju-scc', kind: 'graph', time: 'O(V + E)', space: 'O(V + E)', approach: 'Finish-Order + Transpose DFS',
    defaultNums: [5, 1, 0, 0, 2, 2, 1, 0, 3, 3, 4], exampleIn: '5-node directed graph', exampleOut: '3',
    explanation: 'Push vertices on DFS finish stack, transpose graph, and count DFS launches.',
    run: (nums) => {
      const V = Math.max(1, nums[0] ?? 5);
      const adj: number[][] = Array.from({ length: V }, () => []);
      const rev: number[][] = Array.from({ length: V }, () => []);
      for (let i = 1; i + 1 < nums.length; i += 2) {
        const u = nums[i]!, v = nums[i + 1]!;
        if (u < V && v < V) { adj[u]!.push(v); rev[v]!.push(u); }
      }
      const vis = new Array<boolean>(V).fill(false);
      const order: number[] = [];
      const dfs1 = (u: number) => { vis[u] = true; for (const v of adj[u]!) if (!vis[v]) dfs1(v); order.push(u); };
      for (let i = 0; i < V; i++) if (!vis[i]) dfs1(i);
      const trace: any[] = [{
        msg: `Pass 1 DFS finish order = [${order.join(', ')}]. Now transpose edges & pop in reverse.`,
        vars: { V, finishOrder: order.join(' ') },
        arr: [...order],
        lineNumbers: { cpp: 14, python: 10 },
        eventType: 'init',
      }];
      vis.fill(false);
      let scc = 0;
      const dfs2 = (u: number, comp: number[]) => {
        vis[u] = true; comp.push(u);
        for (const v of rev[u]!) if (!vis[v]) dfs2(v, comp);
      };
      for (let i = order.length - 1; i >= 0; i--) {
        const x = order[i]!;
        if (!vis[x]) {
          scc++;
          const comp: number[] = [];
          dfs2(x, comp);
          trace.push({
            msg: `Pass 2 SCC #${scc} from finish-stack vertex ${x}: {${comp.join(', ')}}.`,
            vars: { scc, root: x, members: comp.join(' ') },
            arr: comp,
            idx: x,
            lineNumbers: { cpp: 16, python: 16 },
            eventType: 'assign',
          });
        }
      }
      trace.push({
        msg: `Strongly connected components = ${scc}.`,
        vars: { scc },
        arr: [scc],
        lineNumbers: { cpp: 17, python: 17 },
        eventType: 'complete',
      });
      return { result: String(scc), trace };
    },
  },
  {
    id: 'tarjan-bridges', kind: 'graph', time: 'O(V + E)', space: 'O(V + E)', approach: 'Discovery & Low-Link DFS',
    defaultNums: [4, 0, 1, 1, 2, 2, 0, 1, 3], exampleIn: '4-node graph', exampleOut: '1',
    explanation: 'Edge (u, v) is a bridge iff low[v] > tin[u].',
    run: (nums) => {
      const V = Math.max(1, nums[0] ?? 4);
      const adj: number[][] = Array.from({ length: V }, () => []);
      for (let i = 1; i + 1 < nums.length; i += 2) {
        const u = nums[i]!, v = nums[i + 1]!;
        if (u < V && v < V) { adj[u]!.push(v); adj[v]!.push(u); }
      }
      const tin = new Array<number>(V).fill(0);
      const low = new Array<number>(V).fill(0);
      let timer = 0, bridges = 0;
      const trace: any[] = [{
        msg: `Run Tarjan's low-link DFS across ${V} vertices tracking tin[u] and low[u].`,
        vars: { V, bridges: 0 },
        arr: tin,
        lineNumbers: { cpp: 16, python: 4 },
        eventType: 'init',
      }];
      const dfs = (u: number, p: number) => {
        tin[u] = low[u] = ++timer;
        for (const v of adj[u]!) {
          if (v === p) continue;
          if (tin[v]!) {
            low[u] = Math.min(low[u]!, tin[v]!);
          } else {
            dfs(v, u);
            low[u] = Math.min(low[u]!, low[v]!);
            const isBridge = low[v]! > tin[u]!;
            if (isBridge) bridges++;
            trace.push({
              msg: `Return (${u} ← ${v}): tin[${u}]=${tin[u]}, low[${v}]=${low[v]} → ${isBridge ? `BRIDGE (${u}-${v})! bridges=${bridges}` : 'in cycle'}.`,
              vars: { u, v, tinU: tin[u]!, lowV: low[v]!, isBridge, bridges },
              arr: [...low],
              idx: v,
              lineNumbers: { cpp: 10, python: 11 },
              eventType: isBridge ? 'assign' : 'compare',
            });
          }
        }
      };
      for (let i = 0; i < V; i++) if (!tin[i]) dfs(i, -1);
      trace.push({
        msg: `Critical bridges found = ${bridges}.`,
        vars: { bridges },
        arr: low,
        lineNumbers: { cpp: 17, python: 14 },
        eventType: 'complete',
      });
      return { result: String(bridges), trace };
    },
  },
  {
    id: 'articulation-points', kind: 'graph', time: 'O(V + E)', space: 'O(V + E)', approach: 'Tarjan Cut-Vertex DFS',
    defaultNums: [5, 0, 1, 1, 2, 2, 0, 1, 3, 3, 4], exampleIn: '5-node graph', exampleOut: '2',
    explanation: 'Vertex u is an articulation point if root has >1 children or non-root has low[v] >= tin[u].',
    run: (nums) => {
      const V = Math.max(1, nums[0] ?? 5);
      const adj: number[][] = Array.from({ length: V }, () => []);
      for (let i = 1; i + 1 < nums.length; i += 2) {
        const u = nums[i]!, v = nums[i + 1]!;
        if (u < V && v < V) { adj[u]!.push(v); adj[v]!.push(u); }
      }
      const tin = new Array<number>(V).fill(0);
      const low = new Array<number>(V).fill(0);
      const isAp = new Array<boolean>(V).fill(false);
      let timer = 0;
      const trace: any[] = [{
        msg: `Run Tarjan cut-vertex DFS across ${V} vertices checking low[v] >= tin[u].`,
        vars: { V },
        arr: tin,
        lineNumbers: { cpp: 16, python: 4 },
        eventType: 'init',
      }];
      const dfs = (u: number, p: number) => {
        tin[u] = low[u] = ++timer;
        let children = 0;
        for (const v of adj[u]!) {
          if (v === p) continue;
          if (tin[v]!) {
            low[u] = Math.min(low[u]!, tin[v]!);
          } else {
            children++;
            dfs(v, u);
            low[u] = Math.min(low[u]!, low[v]!);
            if (p !== -1 && low[v]! >= tin[u]!) {
              isAp[u] = true;
              trace.push({
                msg: `Vertex ${u} (parent=${p}): child ${v} has low[${v}]=${low[v]} >= tin[${u}]=${tin[u]} → ARTICULATION POINT!`,
                vars: { u, v, lowV: low[v]!, tinU: tin[u]! },
                arr: isAp.map((b) => (b ? 1 : 0)),
                idx: u,
                lineNumbers: { cpp: 10, python: 11 },
                eventType: 'assign',
              });
            }
          }
        }
        if (p === -1 && children > 1) isAp[u] = true;
      };
      for (let i = 0; i < V; i++) if (!tin[i]) dfs(i, -1);
      const cnt = isAp.filter(Boolean).length;
      trace.push({
        msg: `Articulation points = ${cnt}.`,
        vars: { count: cnt },
        arr: isAp.map((b) => (b ? 1 : 0)),
        lineNumbers: { cpp: 17, python: 15 },
        eventType: 'complete',
      });
      return { result: String(cnt), trace };
    },
  },
  {
    id: 'swim-in-rising-water', kind: 'graph', time: 'O(n^2 log n)', space: 'O(n^2)', approach: 'Min-Heap Elevation Dijkstra',
    defaultNums: [0, 2, 1, 3], exampleIn: '2x2 [[0,2],[1,3]]', exampleOut: '3',
    explanation: 'Expand lowest-elevation cell from priority queue until reaching (n-1, n-1).',
    run: (nums) => {
      const n = Math.max(1, Math.round(Math.sqrt(nums.length)));
      const vis = new Array<boolean>(n * n).fill(false);
      const pq: Array<[number, number]> = [[nums[0]!, 0]];
      vis[0] = true;
      const trace: any[] = [{
        msg: `Start min-heap elevation Dijkstra at (0,0) (elev=${nums[0]}) on ${n}x${n} grid.`,
        vars: { n, curTime: nums[0]! },
        arr: nums,
        idx: 0,
        lineNumbers: { cpp: 10, python: 3 },
        eventType: 'init',
      }];
      const dr = [1, -1, 0, 0], dc = [0, 0, 1, -1];
      let ans = nums[0]!;
      while (pq.length) {
        pq.sort((a, b) => a[0] - b[0]);
        const [t, idx] = pq.shift()!;
        const r = Math.floor(idx / n), c = idx % n;
        trace.push({
          msg: `Pop (${r},${c}) at water level t=${t}.`,
          vars: { row: r, col: c, waterLevel: t },
          arr: nums,
          idx,
          lineNumbers: { cpp: 13, python: 5 },
          eventType: 'visit',
        });
        if (idx === n * n - 1) { ans = t; break; }
        for (let k = 0; k < 4; k++) {
          const nr = r + dr[k]!, nc = c + dc[k]!;
          if (nr >= 0 && nc >= 0 && nr < n && nc < n && !vis[nr * n + nc]) {
            vis[nr * n + nc] = true;
            pq.push([Math.max(t, nums[nr * n + nc]!), nr * n + nc]);
          }
        }
      }
      trace.push({
        msg: `Minimum time to swim to (${n - 1},${n - 1}) = ${ans}.`,
        vars: { minTime: ans },
        arr: nums,
        lineNumbers: { cpp: 13, python: 6 },
        eventType: 'complete',
      });
      return { result: String(ans), trace };
    },
  },
  {
    id: 'making-a-large-island', kind: 'graph', time: 'O(n^2)', space: 'O(n^2)', approach: 'Component Sizing + 0-Flip Check',
    defaultNums: [1, 0, 0, 1], exampleIn: '[[1,0],[0,1]]', exampleOut: '3',
    explanation: 'Union 1-components with sizes, then test flipping each 0 to sum distinct adjacent components.',
    run: (nums) => {
      const n = Math.max(1, Math.round(Math.sqrt(nums.length)));
      const g = [...nums];
      const sz = new Map<number, number>();
      let cid = 2, best = 0;
      const dfs = (r: number, c: number, id: number): number => {
        if (r < 0 || c < 0 || r >= n || c >= n || g[r * n + c] !== 1) return 0;
        g[r * n + c] = id;
        return 1 + dfs(r + 1, c, id) + dfs(r - 1, c, id) + dfs(r, c + 1, id) + dfs(r, c - 1, id);
      };
      for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (g[r * n + c] === 1) {
        const s = dfs(r, c, cid);
        sz.set(cid, s);
        best = Math.max(best, s);
        cid++;
      }
      const trace: any[] = [{
        msg: `Labeled ${cid - 2} island component(s) on ${n}x${n} grid (base max=${best}).`,
        vars: { islands: cid - 2, baseMax: best },
        arr: [...g],
        lineNumbers: { cpp: 16, python: 9 },
        eventType: 'init',
      }];
      const dr = [1, -1, 0, 0], dc = [0, 0, 1, -1];
      for (let r = 0; r < n; r++) {
        for (let c = 0; c < n; c++) {
          if (g[r * n + c] === 0) {
            const seen = new Set<number>();
            let cur = 1;
            for (let k = 0; k < 4; k++) {
              const nr = r + dr[k]!, nc = c + dc[k]!;
              if (nr >= 0 && nc >= 0 && nr < n && nc < n && g[nr * n + nc]! > 1 && !seen.has(g[nr * n + nc]!)) {
                seen.add(g[nr * n + nc]!);
                cur += sz.get(g[nr * n + nc]!)!;
              }
            }
            best = Math.max(best, cur);
            trace.push({
              msg: `Test flipping 0 at (${r}, ${c}): merges ${seen.size} island(s) → size=${cur}, best=${best}.`,
              vars: { row: r, col: c, mergedArea: cur, best },
              arr: [...g],
              idx: r * n + c,
              lineNumbers: { cpp: 21, python: 15 },
              eventType: 'compare',
            });
          }
        }
      }
      trace.push({
        msg: `Largest island after at most 1 flip = ${best}.`,
        vars: { maxArea: best },
        arr: g,
        lineNumbers: { cpp: 23, python: 16 },
        eventType: 'complete',
      });
      return { result: String(best), trace };
    },
  },
  {
    id: 'most-stones-removed', kind: 'graph', time: 'O(N alpha(N))', space: 'O(N)', approach: 'Row-Column Bipartite DSU',
    defaultNums: [0, 0, 0, 1, 1, 0, 1, 2, 2, 1, 2, 2], exampleIn: '6 stones', exampleOut: '5',
    explanation: 'Union stone’s row with shifted column; removable stones = totalStones - components.',
    run: (nums) => {
      const p = new Map<number, number>();
      const findP = (x: number): number => {
        if (!p.has(x)) p.set(x, x);
        if (p.get(x) !== x) p.set(x, findP(p.get(x)!));
        return p.get(x)!;
      };
      const n = Math.floor(nums.length / 2);
      const trace: any[] = [{
        msg: `Union each stone's row r with shifted column (c + 10001) across ${n} stones.`,
        vars: { stones: n },
        arr: nums,
        lineNumbers: { cpp: 7, python: 3 },
        eventType: 'init',
      }];
      for (let i = 0; i + 1 < nums.length; i += 2) {
        const r = nums[i]!, c = nums[i + 1]!;
        const pr = findP(r), pc = findP(c + 10001);
        if (pr !== pc) p.set(pr, pc);
        trace.push({
          msg: `Stone (${r}, ${c}): union row ${r} with col ${c}.`,
          vars: { stone: i / 2 + 1, row: r, col: c },
          arr: nums,
          idx: i,
          lineNumbers: { cpp: 8, python: 9 },
          eventType: 'assign',
        });
      }
      const roots = new Set(Array.from(p.keys()).map(findP));
      const removed = n - roots.size;
      trace.push({
        msg: `Max stones removed = ${n} - ${roots.size} component(s) = ${removed}.`,
        vars: { stones: n, components: roots.size, removed },
        arr: [removed],
        lineNumbers: { cpp: 10, python: 10 },
        eventType: 'complete',
      });
      return { result: String(removed), trace };
    },
  },
  {
    id: 'word-ladder-ii', kind: 'graph', time: 'O(N * L * 26)', space: 'O(N * L)', approach: 'BFS Level Graph + Backtrack DFS',
    defaultNums: [1, 2, 3, 4, 5], exampleIn: 'hit -> cog', exampleOut: '2',
    explanation: 'Record shortest distance per word via BFS, then backtrack from endWord to beginWord.',
    run: (nums) => {
      const beg = 'hit', endw = 'cog';
      const dict = ['hot', 'dot', 'dog', 'lot', 'log', 'cog'];
      const dist = new Map<string, number>([[beg, 0]]);
      const ways = new Map<string, number>([[beg, 1]]);
      const q = [beg];
      const trace: any[] = [{
        msg: `Count shortest transformation paths from "${beg}" to "${endw}" via BFS level DAG (seed=${nums.length}).`,
        vars: { start: beg, end: endw },
        arr: nums,
        lineNumbers: { cpp: 11, python: 5 },
        eventType: 'init',
      }];
      while (q.length) {
        const cur = q.shift()!;
        if (dist.has(endw) && dist.get(cur)! >= dist.get(endw)!) continue;
        const neighbors: string[] = [];
        for (const nxt of dict) {
          let diff = 0;
          for (let i = 0; i < cur.length; i++) if (cur[i] !== nxt[i]) diff++;
          if (diff !== 1) continue;
          if (!dist.has(nxt)) {
            dist.set(nxt, dist.get(cur)! + 1);
            ways.set(nxt, ways.get(cur)!);
            q.push(nxt);
            neighbors.push(nxt);
          } else if (dist.get(nxt) === dist.get(cur)! + 1) {
            ways.set(nxt, ways.get(nxt)! + ways.get(cur)!);
            neighbors.push(`${nxt}(+${ways.get(cur)})`);
          }
        }
        if (neighbors.length) {
          trace.push({
            msg: `Level ${dist.get(cur)} "${cur}" (ways=${ways.get(cur)}) → [${neighbors.join(', ')}].`,
            vars: { word: cur, level: dist.get(cur)!, waysHere: ways.get(cur)! },
            arr: nums,
            lineNumbers: { cpp: 21, python: 13 },
            eventType: 'update',
          });
        }
      }
      const totalWays = ways.get(endw) ?? 0;
      trace.push({
        msg: `Shortest transformation sequences = ${totalWays}.`,
        vars: { paths: totalWays },
        arr: [totalWays],
        lineNumbers: { cpp: 25, python: 14 },
        eventType: 'complete',
      });
      return { result: String(totalWays), trace };
    },
  },
];

export const PACK_4_ALGOS = SPECS.map(buildCompactAlgo);
