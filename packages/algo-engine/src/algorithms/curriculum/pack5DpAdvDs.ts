import { buildCompactAlgo, type CompactAlgoSpec } from './packHelpers';

const SPECS: CompactAlgoSpec[] = [
  // --- Dynamic Programming (34) ---
  {
    id: 'frog-jump-k-steps', kind: 'grid1d', time: 'O(n * k)', space: 'O(n)', approach: 'K-Step 1D DP',
    defaultNums: [10, 30, 40, 50, 20], exampleIn: 'h=[10,30,40,50,20], k=3', exampleOut: '30',
    explanation: 'dp[i] = min over j=1..k of (dp[i-j] + |h[i] - h[i-j]|).',
    run: (nums) => {
      const k = 3, n = nums.length;
      const dp = new Array<number>(n).fill(Infinity);
      dp[0] = 0;
      const trace: any[] = [{
        msg: `Initialize dp[0] = 0 for K=${k} frog jumps across heights [${nums.join(', ')}].`,
        vars: { k, n, dp0: 0 },
        arr: dp.map((v) => (v === Infinity ? -1 : v)),
        idx: 0,
        lineNumbers: { cpp: 8, python: 4 },
        eventType: 'init',
      }];
      for (let i = 1; i < n; i++) {
        for (let j = Math.max(0, i - k); j < i; j++) {
          dp[i] = Math.min(dp[i]!, dp[j]! + Math.abs(nums[i]! - nums[j]!));
        }
        trace.push({
          msg: `Stone ${i} (h=${nums[i]}): best jump from [${Math.max(0, i - k)}..${i - 1}] gives dp[${i}] = ${dp[i]}.`,
          vars: { stone: i, height: nums[i]!, minEnergyHere: dp[i]!, dp: dp.map((v) => (v === Infinity ? -1 : v)).join(' ') },
          arr: dp.map((v) => (v === Infinity ? -1 : v)),
          idx: i,
          lineNumbers: { cpp: 9, python: 6 },
          eventType: 'assign',
        });
      }
      trace.push({
        msg: `Min energy = ${dp[n - 1]}.`,
        vars: { energy: dp[n - 1]! },
        arr: dp,
        lineNumbers: { cpp: 10, python: 7 },
        eventType: 'complete',
      });
      return { result: String(dp[n - 1]!), trace };
    },
  },
  {
    id: 'house-robber-ii', kind: 'grid1d', time: 'O(n)', space: 'O(1)', approach: 'Circular Split max([0..n-2], [1..n-1])',
    defaultNums: [2, 3, 2], exampleIn: '[2, 3, 2]', exampleOut: '3',
    explanation: 'Since first and last houses are adjacent, solve two linear subproblems and take max.',
    run: (nums) => {
      const robLine = (arr: number[]) => {
        let p2 = 0, p1 = 0;
        for (const x of arr) { const c = Math.max(p1, p2 + x); p2 = p1; p1 = c; }
        return p1;
      };
      if (nums.length === 1) {
        return {
          result: String(nums[0]!),
          trace: [{ msg: `Single house: rob ${nums[0]}.`, vars: { ans: nums[0]! }, arr: nums, lineNumbers: { cpp: 11, python: 6 }, eventType: 'complete' }],
        };
      }
      const r1 = robLine(nums.slice(0, -1));
      const r2 = robLine(nums.slice(1));
      const ans = Math.max(r1, r2);
      const trace: any[] = [
        {
          msg: `Circular houses [${nums.join(', ')}]: split into [0..n-2] and [1..n-1].`,
          vars: { n: nums.length },
          arr: nums,
          lineNumbers: { cpp: 12, python: 6 },
          eventType: 'init',
        },
        {
          msg: `Case 1 (exclude last): [${nums.slice(0, -1).join(', ')}] → max = ${r1}.`,
          vars: { case1: r1 },
          arr: nums.slice(0, -1),
          lineNumbers: { cpp: 6, python: 4 },
          eventType: 'assign',
        },
        {
          msg: `Case 2 (exclude first): [${nums.slice(1).join(', ')}] → max = ${r2}.`,
          vars: { case1: r1, case2: r2 },
          arr: nums.slice(1),
          lineNumbers: { cpp: 6, python: 4 },
          eventType: 'assign',
        },
        {
          msg: `Max circular rob = max(${r1}, ${r2}) = ${ans}.`,
          vars: { ans },
          arr: [r1, r2, ans],
          lineNumbers: { cpp: 12, python: 6 },
          eventType: 'complete',
        },
      ];
      return { result: String(ans), trace };
    },
  },
  {
    id: 'ninja-training-2d', kind: 'grid1d', time: 'O(n * 4 * 3)', space: 'O(4)', approach: '2D Activity State DP',
    defaultNums: [1, 2, 5, 3, 1, 1, 3, 3, 3], exampleIn: '3 days x 3 tasks', exampleOut: '11',
    explanation: 'dp[day][lastTask] = max points choosing task != lastTask.',
    run: (nums) => {
      const days = Math.max(1, Math.floor(nums.length / 3));
      let prev = [nums[0] ?? 0, nums[1] ?? 0, nums[2] ?? 0];
      const trace: any[] = [{
        msg: `Day 0 base merit points: [${prev.join(', ')}].`,
        vars: { day: 0, dp: prev.join(' ') },
        arr: [...prev],
        lineNumbers: { cpp: 6, python: 2 },
        eventType: 'init',
      }];
      for (let d = 1; d < days; d++) {
        const next = [0, 0, 0];
        for (let t = 0; t < 3; t++) {
          next[t] = (nums[d * 3 + t] ?? 0) + Math.max(prev[(t + 1) % 3]!, prev[(t + 2) % 3]!);
        }
        prev = next;
        trace.push({
          msg: `Day ${d} (choosing task 0/1/2 != prev): dp = [${prev.join(', ')}].`,
          vars: { day: d, dp: prev.join(' '), bestSoFar: Math.max(...prev) },
          arr: [...prev],
          lineNumbers: { cpp: 9, python: 4 },
          eventType: 'update',
        });
      }
      const ans = Math.max(...prev);
      trace.push({
        msg: `Max merit points = ${ans}.`,
        vars: { maxPoints: ans },
        arr: prev,
        lineNumbers: { cpp: 12, python: 5 },
        eventType: 'complete',
      });
      return { result: String(ans), trace };
    },
  },
  {
    id: 'unique-paths-obstacles', kind: 'grid1d', time: 'O(m * n)', space: 'O(n)', approach: 'Blocked-Cell Zeroing 2D DP',
    defaultNums: [0, 0, 0, 0, 1, 0, 0, 0, 0], exampleIn: '3x3 with center obstacle', exampleOut: '2',
    explanation: 'Set dp[r][c] = 0 whenever grid[r][c] == 1.',
    run: (nums) => {
      const n = Math.max(1, Math.floor(Math.sqrt(nums.length)));
      const dp = new Array<number>(n).fill(0);
      const trace: any[] = [{
        msg: `Tabulate unique paths on ${n}x${n} grid, zeroing obstacle (1) cells.`,
        vars: { n },
        arr: [...dp],
        lineNumbers: { cpp: 7, python: 3 },
        eventType: 'init',
      }];
      for (let r = 0; r < n; r++) {
        for (let c = 0; c < n; c++) {
          if (nums[r * n + c] === 1) dp[c] = 0;
          else if (r === 0 && c === 0) dp[c] = 1;
          else if (c > 0) dp[c] = dp[c]! + dp[c - 1]!;
        }
        trace.push({
          msg: `After row ${r}: dp = [${dp.join(', ')}].`,
          vars: { row: r, dp: dp.join(' ') },
          arr: [...dp],
          lineNumbers: { cpp: 11, python: 8 },
          eventType: 'update',
        });
      }
      trace.push({
        msg: `Unique paths = ${dp[n - 1]}.`,
        vars: { paths: dp[n - 1]! },
        arr: dp,
        lineNumbers: { cpp: 13, python: 9 },
        eventType: 'complete',
      });
      return { result: String(dp[n - 1]!), trace };
    },
  },
  {
    id: 'triangle-min-path', kind: 'grid1d', time: 'O(n^2)', space: 'O(n)', approach: 'Bottom-Up Apex DP',
    defaultNums: [2, 3, 4, 6, 5, 7, 4, 1, 8, 3], exampleIn: '4-row triangle', exampleOut: '11',
    explanation: 'Start from last row and compute dp[c] = tri[r][c] + min(dp[c], dp[c+1]).',
    run: (nums) => {
      const tri: number[][] = [];
      let idx = 0, r = 1;
      while (idx + r <= nums.length) { tri.push(nums.slice(idx, idx + r)); idx += r; r++; }
      if (!tri.length) return { result: '0', trace: [{ msg: 'Empty triangle.', vars: {}, arr: [0], lineNumbers: { cpp: 10, python: 6 }, eventType: 'complete' }] };
      const trace: any[] = [{
        msg: `Start bottom-up DP from base row [${tri[tri.length - 1]!.join(', ')}] of ${tri.length}-row triangle.`,
        vars: { rows: tri.length },
        arr: [...tri[tri.length - 1]!],
        lineNumbers: { cpp: 8, python: 4 },
        eventType: 'init',
      }];
      for (let i = tri.length - 2; i >= 0; i--) {
        for (let j = 0; j < tri[i]!.length; j++) {
          tri[i]![j]! += Math.min(tri[i + 1]![j]!, tri[i + 1]![j + 1]!);
        }
        trace.push({
          msg: `Row ${i}: updated min sums = [${tri[i]!.join(', ')}].`,
          vars: { row: i, rowDp: tri[i]!.join(' ') },
          arr: [...tri[i]!],
          lineNumbers: { cpp: 9, python: 5 },
          eventType: 'update',
        });
      }
      trace.push({
        msg: `Min triangle path sum = ${tri[0]![0]}.`,
        vars: { minSum: tri[0]![0]! },
        arr: tri[0]!,
        lineNumbers: { cpp: 10, python: 6 },
        eventType: 'complete',
      });
      return { result: String(tri[0]![0]!), trace };
    },
  },
  {
    id: 'min-falling-path-sum', kind: 'grid1d', time: 'O(n^2)', space: 'O(n)', approach: '3-Neighbor Row Transition DP',
    defaultNums: [2, 1, 3, 6, 5, 4, 7, 8, 9], exampleIn: '[[2,1,3],[6,5,4],[7,8,9]]', exampleOut: '13',
    explanation: 'dp[r][c] = mat[r][c] + min(dp[r-1][c-1], dp[r-1][c], dp[r-1][c+1]).',
    run: (nums) => {
      const n = Math.max(1, Math.floor(Math.sqrt(nums.length)));
      let dp = nums.slice(0, n);
      const trace: any[] = [{
        msg: `Row 0 base DP = [${dp.join(', ')}] on ${n}x${n} matrix.`,
        vars: { n, row: 0, dp: dp.join(' ') },
        arr: [...dp],
        lineNumbers: { cpp: 7, python: 2 },
        eventType: 'init',
      }];
      for (let r = 1; r < n; r++) {
        const next = new Array<number>(n).fill(0);
        for (let c = 0; c < n; c++) {
          const bestPrev = Math.min(dp[c]!, c > 0 ? dp[c - 1]! : Infinity, c + 1 < n ? dp[c + 1]! : Infinity);
          next[c] = nums[r * n + c]! + bestPrev;
        }
        dp = next;
        trace.push({
          msg: `Row ${r}: 3-neighbor min transitions → dp = [${dp.join(', ')}].`,
          vars: { row: r, dp: dp.join(' '), rowMin: Math.min(...dp) },
          arr: [...dp],
          lineNumbers: { cpp: 14, python: 4 },
          eventType: 'update',
        });
      }
      const ans = Math.min(...dp);
      trace.push({
        msg: `Min falling sum = ${ans}.`,
        vars: { minSum: ans },
        arr: dp,
        lineNumbers: { cpp: 17, python: 5 },
        eventType: 'complete',
      });
      return { result: String(ans), trace };
    },
  },
  {
    id: 'partition-min-abs-diff', kind: 'grid1d', time: 'O(n * sum)', space: 'O(sum)', approach: 'Subset Sum Last-Row Scan',
    defaultNums: [1, 2, 3, 4], exampleIn: '[1, 2, 3, 4]', exampleOut: '0',
    explanation: 'Inspect achievable sums s <= total/2 in subset DP and minimize |total - 2*s|.',
    run: (nums) => {
      const tot = nums.reduce((a, b) => a + b, 0);
      const half = Math.floor(tot / 2);
      const dp = new Array<boolean>(half + 1).fill(false);
      dp[0] = true;
      const trace: any[] = [{
        msg: `Total sum=${tot}. Compute achievable subset sums in [0..${half}].`,
        vars: { total: tot, half },
        arr: dp.map((b) => (b ? 1 : 0)),
        lineNumbers: { cpp: 7, python: 2 },
        eventType: 'init',
      }];
      nums.forEach((x, idx) => {
        const v = Math.abs(x);
        for (let s = half; s >= v; s--) if (dp[s - v]) dp[s] = true;
        trace.push({
          msg: `Include item ${v} (idx=${idx}) → reachable sums: [${dp.map((b, i) => (b ? i : -1)).filter((i) => i >= 0).join(', ')}].`,
          vars: { item: v },
          arr: dp.map((b) => (b ? 1 : 0)),
          lineNumbers: { cpp: 8, python: 5 },
          eventType: 'update',
        });
      });
      let best = tot;
      for (let s = half; s >= 0; s--) if (dp[s]) { best = tot - 2 * s; break; }
      trace.push({
        msg: `Min |S1 - S2| = ${best}.`,
        vars: { minDiff: best },
        arr: dp.map((b) => (b ? 1 : 0)),
        lineNumbers: { cpp: 9, python: 6 },
        eventType: 'complete',
      });
      return { result: String(best), trace };
    },
  },
  {
    id: 'count-subsets-sum-k', kind: 'grid1d', time: 'O(n * k)', space: 'O(k)', approach: '1D Subset Count DP',
    defaultNums: [1, 2, 2, 3], exampleIn: 'nums=[1,2,2,3], k=3', exampleOut: '3',
    explanation: 'dp[s] += dp[s - x] iterating s from k down to x.',
    run: (nums) => {
      const k = 3, dp = new Array<number>(k + 1).fill(0);
      dp[0] = 1;
      const trace: any[] = [{
        msg: `Initialize dp[0] = 1 for target sum k=${k}.`,
        vars: { k, dp: dp.join(' ') },
        arr: [...dp],
        lineNumbers: { cpp: 5, python: 2 },
        eventType: 'init',
      }];
      nums.forEach((x, idx) => {
        for (let s = k; s >= x; s--) dp[s] = dp[s]! + dp[s - x]!;
        trace.push({
          msg: `After item[${idx}]=${x}: dp[0..${k}] = [${dp.join(', ')}].`,
          vars: { item: x, dp: dp.join(' '), waysToK: dp[k]! },
          arr: [...dp],
          lineNumbers: { cpp: 6, python: 4 },
          eventType: 'update',
        });
      });
      trace.push({
        msg: `Subset count summing to ${k} = ${dp[k]}.`,
        vars: { count: dp[k]! },
        arr: dp,
        lineNumbers: { cpp: 7, python: 5 },
        eventType: 'complete',
      });
      return { result: String(dp[k]!), trace };
    },
  },
  {
    id: 'target-sum-signs', kind: 'grid1d', time: 'O(n * S)', space: 'O(S)', approach: 'Subset Difference Reduction',
    defaultNums: [1, 1, 1, 1, 1], exampleIn: 'nums=[1,1,1,1,1], target=3', exampleOut: '5',
    explanation: 'Assigning +/- signs reduces to counting subsets with sum (total + target) / 2.',
    run: (nums) => {
      const target = 3, tot = nums.reduce((a, b) => a + b, 0);
      if ((tot + target) % 2 !== 0 || tot < Math.abs(target)) {
        return {
          result: '0',
          trace: [
            { msg: `Check target=${target} against total sum=${tot}.`, vars: { tot, target }, arr: [0], lineNumbers: { cpp: 8, python: 2 }, eventType: 'init' },
            { msg: 'Target parity mismatch → 0 ways.', vars: { tot, target }, arr: [0], lineNumbers: { cpp: 9, python: 3 }, eventType: 'complete' },
          ],
        };
      }
      const need = (tot + target) / 2;
      const dp = new Array<number>(need + 1).fill(0);
      dp[0] = 1;
      const trace: any[] = [{
        msg: `Reduce +/- signs to subset sum need = (${tot} + ${target}) / 2 = ${need}.`,
        vars: { total: tot, target, subsetTarget: need },
        arr: [...dp],
        lineNumbers: { cpp: 10, python: 4 },
        eventType: 'init',
      }];
      nums.forEach((x, idx) => {
        for (let j = need; j >= x; j--) dp[j] = dp[j]! + dp[j - x]!;
        trace.push({
          msg: `Process nums[${idx}]=${x} → dp = [${dp.join(', ')}].`,
          vars: { idx, val: x, waysSoFar: dp[need]! },
          arr: [...dp],
          lineNumbers: { cpp: 11, python: 6 },
          eventType: 'update',
        });
      });
      trace.push({
        msg: `Ways = ${dp[need]}.`,
        vars: { ways: dp[need]! },
        arr: dp,
        lineNumbers: { cpp: 12, python: 7 },
        eventType: 'complete',
      });
      return { result: String(dp[need]!), trace };
    },
  },
  {
    id: 'rod-cutting-dp', kind: 'grid1d', time: 'O(N^2)', space: 'O(N)', approach: 'Unbounded Piece-Length DP',
    defaultNums: [2, 5, 7, 8, 10], exampleIn: 'prices=[2,5,7,8,10], N=5', exampleOut: '12',
    explanation: 'dp[len] = max(dp[len], price[cut - 1] + dp[len - cut]).',
    run: (nums) => {
      const n = nums.length, dp = new Array<number>(n + 1).fill(0);
      const trace: any[] = [{
        msg: `Optimize rod cuts for length N=${n} with prices [${nums.join(', ')}].`,
        vars: { N: n },
        arr: [...dp],
        lineNumbers: { cpp: 7, python: 2 },
        eventType: 'init',
      }];
      for (let len = 1; len <= n; len++) {
        for (let cut = 1; cut <= len; cut++) {
          dp[len] = Math.max(dp[len]!, nums[cut - 1]! + dp[len - cut]!);
        }
        trace.push({
          msg: `Length ${len}: best revenue dp[${len}] = ${dp[len]}.`,
          vars: { len, bestRevenue: dp[len]!, dp: dp.join(' ') },
          arr: [...dp],
          lineNumbers: { cpp: 8, python: 4 },
          eventType: 'assign',
        });
      }
      trace.push({
        msg: `Max revenue = ${dp[n]}.`,
        vars: { revenue: dp[n]! },
        arr: dp,
        lineNumbers: { cpp: 9, python: 5 },
        eventType: 'complete',
      });
      return { result: String(dp[n]!), trace };
    },
  },
  {
    id: 'coin-change-ii', kind: 'grid1d', time: 'O(n * amount)', space: 'O(amount)', approach: '1D Combination Ways DP',
    defaultNums: [1, 2, 5], exampleIn: 'coins=[1,2,5], amount=5', exampleOut: '4',
    explanation: 'Outer loop over coins, inner loop amount forward to count combinations without permutations.',
    run: (nums) => {
      const amt = 5, dp = new Array<number>(amt + 1).fill(0);
      dp[0] = 1;
      const trace: any[] = [{
        msg: `Count coin combinations for amount=${amt} using coins [${nums.join(', ')}].`,
        vars: { amount: amt, dp: dp.join(' ') },
        arr: [...dp],
        lineNumbers: { cpp: 5, python: 2 },
        eventType: 'init',
      }];
      for (const c of nums) {
        if (c > 0) for (let a = c; a <= amt; a++) dp[a] = dp[a]! + dp[a - c]!;
        trace.push({
          msg: `Include coin ${c}: dp[0..${amt}] = [${dp.join(', ')}].`,
          vars: { coin: c, waysToAmt: dp[amt]! },
          arr: [...dp],
          lineNumbers: { cpp: 6, python: 4 },
          eventType: 'update',
        });
      }
      trace.push({
        msg: `Total ways = ${dp[amt]}.`,
        vars: { ways: dp[amt]! },
        arr: dp,
        lineNumbers: { cpp: 7, python: 5 },
        eventType: 'complete',
      });
      return { result: String(dp[amt]!), trace };
    },
  },
  {
    id: 'longest-common-substring', kind: 'grid1d', time: 'O(m * n)', space: 'O(n)', approach: 'Contiguous Suffix Match DP',
    defaultNums: [1, 2, 3, 2, 1], exampleIn: 's1="abcde", s2="abfcde"', exampleOut: '3',
    explanation: 'If chars match, dp[i][j] = 1 + dp[i-1][j-1]; else reset to 0.',
    run: (nums) => {
      const a = 'abcde', b = 'abfcde';
      const dp = new Array<number>(b.length + 1).fill(0);
      let best = 0;
      const trace: any[] = [{
        msg: `Find longest common contiguous substring of "${a}" and "${b}" (seed=${nums.length}).`,
        vars: { s1: a, s2: b, best: 0 },
        arr: [...dp],
        lineNumbers: { cpp: 8, python: 2 },
        eventType: 'init',
      }];
      for (let i = 1; i <= a.length; i++) {
        for (let j = b.length; j >= 1; j--) {
          dp[j] = a[i - 1] === b[j - 1] ? dp[j - 1]! + 1 : 0;
          best = Math.max(best, dp[j]!);
        }
        trace.push({
          msg: `Char '${a[i - 1]}' (i=${i}): suffix match lengths = [${dp.slice(1).join(', ')}], best=${best}.`,
          vars: { i, ch: a[i - 1]!, best },
          arr: dp.slice(1),
          lineNumbers: { cpp: 11, python: 6 },
          eventType: 'update',
        });
      }
      trace.push({
        msg: `Longest common substring = ${best}.`,
        vars: { maxLen: best },
        arr: dp.slice(1),
        lineNumbers: { cpp: 13, python: 7 },
        eventType: 'complete',
      });
      return { result: String(best), trace };
    },
  },
  {
    id: 'longest-palindromic-subseq', kind: 'grid1d', time: 'O(n^2)', space: 'O(n)', approach: 'LCS(s, reverse(s))',
    defaultNums: [1, 2, 2, 1, 3], exampleIn: '"bbbab"', exampleOut: '3',
    explanation: 'Longest palindromic subsequence equals LCS of s and reverse(s).',
    run: (nums) => {
      const a = nums, b = [...nums].reverse(), n = a.length;
      let dp = new Array<number>(n + 1).fill(0);
      const trace: any[] = [{
        msg: `Compute LPS([${a.join(', ')}]) via LCS with reversed [${b.join(', ')}].`,
        vars: { n },
        arr: dp.slice(1),
        lineNumbers: { cpp: 7, python: 3 },
        eventType: 'init',
      }];
      for (let i = 1; i <= n; i++) {
        const next = new Array<number>(n + 1).fill(0);
        for (let j = 1; j <= n; j++) {
          next[j] = a[i - 1] === b[j - 1] ? 1 + dp[j - 1]! : Math.max(dp[j]!, next[j - 1]!);
        }
        dp = next;
        trace.push({
          msg: `Row i=${i} (${a[i - 1]}): dp = [${dp.slice(1).join(', ')}].`,
          vars: { i, val: a[i - 1]!, bestSoFar: dp[n]! },
          arr: dp.slice(1),
          lineNumbers: { cpp: 8, python: 6 },
          eventType: 'update',
        });
      }
      trace.push({
        msg: `LPS length = ${dp[n]}.`,
        vars: { lps: dp[n]! },
        arr: dp.slice(1),
        lineNumbers: { cpp: 9, python: 7 },
        eventType: 'complete',
      });
      return { result: String(dp[n]!), trace };
    },
  },
  {
    id: 'min-insertions-palindrome', kind: 'grid1d', time: 'O(n^2)', space: 'O(n)', approach: 'n - LPS(s)',
    defaultNums: [1, 2, 3, 2, 1], exampleIn: '"mbadm"', exampleOut: '0',
    explanation: 'Keep the longest palindromic subsequence intact and mirror remaining n - LPS(s) chars.',
    run: (nums) => {
      const a = nums, b = [...nums].reverse(), n = a.length;
      let dp = new Array<number>(n + 1).fill(0);
      const trace: any[] = [{
        msg: `Compute LPS([${a.join(', ')}]) to find min insertions = n - LPS.`,
        vars: { n },
        arr: dp.slice(1),
        lineNumbers: { cpp: 7, python: 3 },
        eventType: 'init',
      }];
      for (let i = 1; i <= n; i++) {
        const next = new Array<number>(n + 1).fill(0);
        for (let j = 1; j <= n; j++) {
          next[j] = a[i - 1] === b[j - 1] ? 1 + dp[j - 1]! : Math.max(dp[j]!, next[j - 1]!);
        }
        dp = next;
        trace.push({
          msg: `Row i=${i}: LPS prefix = ${dp[n]}, min insertions so far = ${n - dp[n]!}.`,
          vars: { i, lps: dp[n]!, insertions: n - dp[n]! },
          arr: dp.slice(1),
          lineNumbers: { cpp: 8, python: 6 },
          eventType: 'update',
        });
      }
      const ins = n - dp[n]!;
      trace.push({
        msg: `Min insertions = ${n} - ${dp[n]} = ${ins}.`,
        vars: { insertions: ins },
        arr: dp.slice(1),
        lineNumbers: { cpp: 9, python: 7 },
        eventType: 'complete',
      });
      return { result: String(ins), trace };
    },
  },
  {
    id: 'shortest-common-supersequence', kind: 'grid1d', time: 'O(m * n)', space: 'O(m * n)', approach: 'LCS DP Table Backtrack',
    defaultNums: [1, 2, 3, 4], exampleIn: 's1="abac", s2="cab"', exampleOut: '5',
    explanation: 'Length = m + n - LCS(s1, s2); backtrack LCS table emitting shared characters once.',
    run: (nums) => {
      const a = 'abac', b = 'cab';
      const n = a.length, m = b.length;
      const dp = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(0));
      const trace: any[] = [{
        msg: `Build LCS DP table for "${a}" (n=${n}) and "${b}" (m=${m}) [seed=${nums.length}].`,
        vars: { s1: a, s2: b, n, m },
        arr: dp[0]!,
        lineNumbers: { cpp: 7, python: 3 },
        eventType: 'init',
      }];
      for (let i = 1; i <= n; i++) {
        for (let j = 1; j <= m; j++) {
          dp[i]![j] = a[i - 1] === b[j - 1] ? 1 + dp[i - 1]![j - 1]! : Math.max(dp[i - 1]![j]!, dp[i]![j - 1]!);
        }
        trace.push({
          msg: `Row i=${i} ('${a[i - 1]}'): LCS row = [${dp[i]!.join(', ')}].`,
          vars: { i, ch: a[i - 1]!, lcsSoFar: dp[i]![m]! },
          arr: [...dp[i]!],
          lineNumbers: { cpp: 9, python: 5 },
          eventType: 'update',
        });
      }
      const ans = n + m - dp[n]![m]!;
      trace.push({
        msg: `SCS length = ${n} + ${m} - LCS(${dp[n]![m]}) = ${ans}.`,
        vars: { lcs: dp[n]![m]!, length: ans },
        arr: dp[n]!,
        lineNumbers: { cpp: 10, python: 6 },
        eventType: 'complete',
      });
      return { result: String(ans), trace };
    },
  },
  {
    id: 'distinct-subsequences', kind: 'grid1d', time: 'O(m * n)', space: 'O(n)', approach: '1D Reverse String Match DP',
    defaultNums: [1, 2, 3, 4], exampleIn: 's="rabbbit", t="rabbit"', exampleOut: '3',
    explanation: 'When s[i] == t[j], dp[j] += dp[j - 1] iterating j backward.',
    run: (nums) => {
      const s = 'rabbbit', t = 'rabbit';
      const dp = new Array<number>(t.length + 1).fill(0);
      dp[0] = 1;
      const trace: any[] = [{
        msg: `Count distinct subsequences of "${s}" matching "${t}" (seed=${nums.length}).`,
        vars: { s, t, dp: dp.join(' ') },
        arr: [...dp],
        lineNumbers: { cpp: 6, python: 3 },
        eventType: 'init',
      }];
      for (let i = 0; i < s.length; i++) {
        const c = s[i]!;
        for (let j = t.length; j >= 1; j--) {
          if (c === t[j - 1]) dp[j] = dp[j]! + dp[j - 1]!;
        }
        trace.push({
          msg: `s[${i}]='${c}': dp = [${dp.join(', ')}].`,
          vars: { idx: i, ch: c, ways: dp[t.length]! },
          arr: [...dp],
          lineNumbers: { cpp: 7, python: 6 },
          eventType: 'update',
        });
      }
      trace.push({
        msg: `Distinct subsequences = ${dp[t.length]}.`,
        vars: { ways: dp[t.length]! },
        arr: dp,
        lineNumbers: { cpp: 8, python: 7 },
        eventType: 'complete',
      });
      return { result: String(dp[t.length]!), trace };
    },
  },
  {
    id: 'wildcard-matching', kind: 'grid1d', time: 'O(m * n)', space: 'O(n)', approach: '2D/1D Wildcard ?/* DP',
    defaultNums: [1, 2, 3], exampleIn: 's="adceb", p="*a*b"', exampleOut: 'true',
    explanation: 'For "*", match empty (dp[i][j-1]) OR consume one char (dp[i-1][j]).',
    run: (nums) => {
      const s = 'adceb', p = '*a*b';
      const n = s.length, m = p.length;
      const dp = Array.from({ length: n + 1 }, () => new Array<boolean>(m + 1).fill(false));
      dp[0]![0] = true;
      for (let j = 1; j <= m; j++) if (p[j - 1] === '*') dp[0]![j] = dp[0]![j - 1]!;
      const trace: any[] = [{
        msg: `Match string "${s}" against wildcard pattern "${p}" (seed=${nums.length}).`,
        vars: { s, p },
        arr: dp[0]!.map((b) => (b ? 1 : 0)),
        lineNumbers: { cpp: 7, python: 3 },
        eventType: 'init',
      }];
      for (let i = 1; i <= n; i++) {
        for (let j = 1; j <= m; j++) {
          if (p[j - 1] === '*') dp[i]![j] = dp[i - 1]![j]! || dp[i]![j - 1]!;
          else if (p[j - 1] === '?' || s[i - 1] === p[j - 1]) dp[i]![j] = dp[i - 1]![j - 1]!;
        }
        trace.push({
          msg: `Prefix "${s.slice(0, i)}" matches pattern prefixes: [${dp[i]!.map((b) => (b ? 'T' : 'F')).join(', ')}].`,
          vars: { prefix: s.slice(0, i), fullMatch: dp[i]![m]! },
          arr: dp[i]!.map((b) => (b ? 1 : 0)),
          lineNumbers: { cpp: 10, python: 9 },
          eventType: 'update',
        });
      }
      const ok = dp[n]![m]!;
      trace.push({
        msg: `Pattern matches = ${ok}.`,
        vars: { match: ok },
        arr: dp[n]!.map((b) => (b ? 1 : 0)),
        lineNumbers: { cpp: 13, python: 10 },
        eventType: 'complete',
      });
      return { result: String(ok), trace };
    },
  },
  {
    id: 'stock-buy-sell-ii', kind: 'grid1d', time: 'O(n)', space: 'O(1)', approach: 'Positive Slope Sum / Holding DP',
    defaultNums: [7, 1, 5, 3, 6, 4], exampleIn: '[7, 1, 5, 3, 6, 4]', exampleOut: '7',
    explanation: 'Sum all positive day-to-day gains (or track hold/not-hold states).',
    run: (nums) => {
      let profit = 0;
      const trace: any[] = [{
        msg: `Scan daily prices [${nums.join(', ')}] accumulating every positive upward delta.`,
        vars: { n: nums.length, profit: 0 },
        arr: nums,
        lineNumbers: { cpp: 3, python: 2 },
        eventType: 'init',
      }];
      for (let i = 1; i < nums.length; i++) {
        const delta = nums[i]! - nums[i - 1]!;
        if (delta > 0) profit += delta;
        trace.push({
          msg: `Day ${i - 1}→${i} (${nums[i - 1]}→${nums[i]}): ${delta > 0 ? `+${delta} gain (profit=${profit})` : `no gain (profit=${profit})`}.`,
          vars: { day: i, prevPrice: nums[i - 1]!, price: nums[i]!, delta, profit },
          arr: nums,
          lineNumbers: { cpp: 3, python: 3 },
          eventType: delta > 0 ? 'assign' : 'compare',
        });
      }
      trace.push({
        msg: `Max unlimited-txn profit = ${profit}.`,
        vars: { profit },
        arr: nums,
        lineNumbers: { cpp: 3, python: 3 },
        eventType: 'complete',
      });
      return { result: String(profit), trace };
    },
  },
  {
    id: 'stock-buy-sell-iii-iv', kind: 'grid1d', time: 'O(n * k)', space: 'O(k)', approach: 'K-Transaction State Machine DP',
    defaultNums: [3, 3, 5, 0, 0, 3, 1, 4], exampleIn: 'k=2, prices=[3,3,5,0,0,3,1,4]', exampleOut: '6',
    explanation: 'Maintain buy[t] and sell[t] states for t = 1..k transactions.',
    run: (nums) => {
      const k = 2, buy = new Array<number>(k + 1).fill(-Infinity), sell = new Array<number>(k + 1).fill(0);
      const trace: any[] = [{
        msg: `Track buy[1..${k}] and sell[1..${k}] states across prices [${nums.join(', ')}].`,
        vars: { k, sell1: 0, sell2: 0 },
        arr: sell.slice(1),
        lineNumbers: { cpp: 8, python: 4 },
        eventType: 'init',
      }];
      nums.forEach((p, day) => {
        for (let t = 1; t <= k; t++) {
          buy[t] = Math.max(buy[t]!, sell[t - 1]! - p);
          sell[t] = Math.max(sell[t]!, buy[t]! + p);
        }
        trace.push({
          msg: `Day ${day} (price=${p}): sell[1]=${sell[1]}, sell[2]=${sell[2]}.`,
          vars: { day, price: p, sell1: sell[1]!, sell2: sell[2]! },
          arr: sell.slice(1),
          lineNumbers: { cpp: 9, python: 7 },
          eventType: 'update',
        });
      });
      trace.push({
        msg: `Max profit with <= ${k} txns = ${sell[k]}.`,
        vars: { profit: sell[k]! },
        arr: sell.slice(1),
        lineNumbers: { cpp: 10, python: 9 },
        eventType: 'complete',
      });
      return { result: String(sell[k]!), trace };
    },
  },
  {
    id: 'stock-cooldown-fee', kind: 'grid1d', time: 'O(n)', space: 'O(1)', approach: 'Hold / Sold / Rest State DP',
    defaultNums: [1, 2, 3, 0, 2], exampleIn: 'prices=[1,2,3,0,2]', exampleOut: '3',
    explanation: 'After selling on day i, transition to cooldown before buying again.',
    run: (nums) => {
      let hold = -Infinity, sold = 0, rest = 0;
      const trace: any[] = [{
        msg: `Track Hold, Sold (cooldown), and Rest states across [${nums.join(', ')}].`,
        vars: { hold: '-INF', sold: 0, rest: 0 },
        arr: [0, 0],
        lineNumbers: { cpp: 5, python: 2 },
        eventType: 'init',
      }];
      nums.forEach((p, day) => {
        const prevSold = sold;
        sold = hold + p;
        hold = Math.max(hold, rest - p);
        rest = Math.max(rest, prevSold);
        trace.push({
          msg: `Day ${day} (price=${p}): hold=${hold}, sold=${sold}, rest=${rest}.`,
          vars: { day, price: p, hold, sold, rest },
          arr: [hold, sold, rest],
          lineNumbers: { cpp: 6, python: 4 },
          eventType: 'update',
        });
      });
      const ans = Math.max(sold, rest);
      trace.push({
        msg: `Max profit with cooldown = ${ans}.`,
        vars: { profit: ans },
        arr: [sold, rest, ans],
        lineNumbers: { cpp: 7, python: 5 },
        eventType: 'complete',
      });
      return { result: String(ans), trace };
    },
  },
  {
    id: 'largest-divisible-subset', kind: 'grid1d', time: 'O(n^2)', space: 'O(n)', approach: 'Sorted Divisibility LIS DP',
    defaultNums: [1, 2, 4, 8], exampleIn: '[1, 2, 4, 8]', exampleOut: '4',
    explanation: 'Sort ascending and run LIS checking nums[i] % nums[j] == 0.',
    run: (nums) => {
      const a = [...nums].sort((x, y) => x - y), dp = new Array<number>(a.length).fill(1);
      const trace: any[] = [{
        msg: `Sort [${a.join(', ')}] ascending and run divisibility LIS DP.`,
        vars: { sorted: a.join(' ') },
        arr: [...dp],
        lineNumbers: { cpp: 7, python: 2 },
        eventType: 'init',
      }];
      for (let i = 0; i < a.length; i++) {
        for (let j = 0; j < i; j++) {
          if (a[j] !== 0 && a[i]! % a[j]! === 0) dp[i] = Math.max(dp[i]!, dp[j]! + 1);
        }
        trace.push({
          msg: `a[${i}]=${a[i]}: divisible chain length dp[${i}] = ${dp[i]}.`,
          vars: { i, val: a[i]!, dpI: dp[i]! },
          arr: [...dp],
          lineNumbers: { cpp: 9, python: 6 },
          eventType: 'assign',
        });
      }
      const ans = Math.max(...dp);
      trace.push({
        msg: `Largest divisible subset size = ${ans}.`,
        vars: { size: ans },
        arr: dp,
        lineNumbers: { cpp: 10, python: 7 },
        eventType: 'complete',
      });
      return { result: String(ans), trace };
    },
  },
  {
    id: 'longest-bitonic-subsequence', kind: 'grid1d', time: 'O(n^2)', space: 'O(n)', approach: 'Prefix LIS + Suffix LDS',
    defaultNums: [1, 11, 2, 10, 4, 5, 2, 1], exampleIn: '[1,11,2,10,4,5,2,1]', exampleOut: '6',
    explanation: 'Compute LIS from left and LDS from right; answer = max(lis[i] + lds[i] - 1).',
    run: (nums) => {
      const n = nums.length, lis = new Array<number>(n).fill(1), lds = new Array<number>(n).fill(1);
      for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) if (nums[i]! > nums[j]!) lis[i] = Math.max(lis[i]!, lis[j]! + 1);
      for (let i = n - 1; i >= 0; i--) for (let j = n - 1; j > i; j--) if (nums[i]! > nums[j]!) lds[i] = Math.max(lds[i]!, lds[j]! + 1);
      const trace: any[] = [{
        msg: `Computed prefix LIS [${lis.join(', ')}] and suffix LDS [${lds.join(', ')}].`,
        vars: { lis: lis.join(' '), lds: lds.join(' ') },
        arr: lis,
        lineNumbers: { cpp: 8, python: 4 },
        eventType: 'init',
      }];
      let best = 1;
      for (let i = 0; i < n; i++) {
        const bitonic = lis[i]! + lds[i]! - 1;
        best = Math.max(best, bitonic);
        trace.push({
          msg: `Peak i=${i} (${nums[i]}): lis[${i}](${lis[i]}) + lds[${i}](${lds[i]}) - 1 = ${bitonic}, best=${best}.`,
          vars: { peakIdx: i, peakVal: nums[i]!, bitonic, best },
          arr: lis.map((v, idx) => v + lds[idx]! - 1),
          lineNumbers: { cpp: 10, python: 10 },
          eventType: 'update',
        });
      }
      trace.push({
        msg: `Longest bitonic subsequence = ${best}.`,
        vars: { maxLen: best },
        arr: lis.map((v, idx) => v + lds[idx]! - 1),
        lineNumbers: { cpp: 11, python: 10 },
        eventType: 'complete',
      });
      return { result: String(best), trace };
    },
  },
  {
    id: 'matrix-chain-multiplication', kind: 'grid1d', time: 'O(n^3)', space: 'O(n^2)', approach: 'Interval Split-Point DP',
    defaultNums: [10, 20, 30, 40, 30], exampleIn: 'dims=[10,20,30,40,30]', exampleOut: '30000',
    explanation: 'dp[i][j] = min over k in [i..j-1] of dp[i][k] + dp[k+1][j] + dims[i-1]*dims[k]*dims[j].',
    run: (nums) => {
      const n = nums.length, dp = Array.from({ length: n }, () => new Array<number>(n).fill(0));
      const trace: any[] = [{
        msg: `Tabulate interval DP for ${Math.max(0, n - 1)} matrices with dims [${nums.join(', ')}].`,
        vars: { matrices: Math.max(0, n - 1) },
        arr: nums,
        lineNumbers: { cpp: 7, python: 3 },
        eventType: 'init',
      }];
      for (let len = 2; len < n; len++) {
        for (let i = 1; i + len - 1 < n; i++) {
          const j = i + len - 1;
          dp[i]![j] = Infinity;
          for (let k = i; k < j; k++) {
            dp[i]![j] = Math.min(dp[i]![j]!, dp[i]![k]! + dp[k + 1]![j]! + nums[i - 1]! * nums[k]! * nums[j]!);
          }
          trace.push({
            msg: `Chain [${i}..${j}] (len=${len}): min scalar muls dp[${i}][${j}] = ${dp[i]![j]}.`,
            vars: { i, j, len, cost: dp[i]![j]! },
            arr: dp[1]!.slice(1),
            lineNumbers: { cpp: 10, python: 7 },
            eventType: 'assign',
          });
        }
      }
      const ans = n > 1 ? dp[1]![n - 1]! : 0;
      trace.push({
        msg: `Min scalar multiplications = ${ans}.`,
        vars: { minOps: ans },
        arr: [ans],
        lineNumbers: { cpp: 12, python: 8 },
        eventType: 'complete',
      });
      return { result: String(ans), trace };
    },
  },
  {
    id: 'min-cost-cut-stick', kind: 'grid1d', time: 'O(c^3)', space: 'O(c^2)', approach: 'Sorted Cut Interval DP',
    defaultNums: [7, 1, 3, 4, 5], exampleIn: 'n=7, cuts=[1,3,4,5]', exampleOut: '16',
    explanation: 'Pad cuts with [0, n], sort, and try each cut k as first cut in interval (i, j).',
    run: (nums) => {
      const n = nums[0] ?? 7;
      const cuts = [0, ...nums.slice(1).sort((a, b) => a - b), n];
      const m = cuts.length;
      const dp = Array.from({ length: m }, () => new Array<number>(m).fill(0));
      const trace: any[] = [{
        msg: `Pad & sort cuts for stick length ${n}: [${cuts.join(', ')}].`,
        vars: { stickLen: n, cuts: cuts.join(' ') },
        arr: cuts,
        lineNumbers: { cpp: 8, python: 3 },
        eventType: 'init',
      }];
      for (let len = 2; len < m; len++) {
        for (let i = 0; i + len < m; i++) {
          const j = i + len;
          dp[i]![j] = Infinity;
          for (let k = i + 1; k < j; k++) {
            dp[i]![j] = Math.min(dp[i]![j]!, cuts[j]! - cuts[i]! + dp[i]![k]! + dp[k]![j]!);
          }
          trace.push({
            msg: `Segment (${cuts[i]}, ${cuts[j]}): min cut cost dp[${i}][${j}] = ${dp[i]![j]}.`,
            vars: { leftCut: cuts[i]!, rightCut: cuts[j]!, cost: dp[i]![j]! },
            arr: dp[0]!,
            lineNumbers: { cpp: 12, python: 8 },
            eventType: 'assign',
          });
        }
      }
      trace.push({
        msg: `Min cut cost = ${dp[0]![m - 1]}.`,
        vars: { minCost: dp[0]![m - 1]! },
        arr: dp[0]!,
        lineNumbers: { cpp: 14, python: 9 },
        eventType: 'complete',
      });
      return { result: String(dp[0]![m - 1]!), trace };
    },
  },
  {
    id: 'burst-balloons', kind: 'grid1d', time: 'O(n^3)', space: 'O(n^2)', approach: 'Last-Balloon Interval DP',
    defaultNums: [3, 1, 5, 8], exampleIn: '[3, 1, 5, 8]', exampleOut: '167',
    explanation: 'Choose k as the LAST balloon burst in (i, j) so neighbors nums[i] and nums[j] are fixed.',
    run: (nums) => {
      const a = [1, ...nums, 1], n = a.length;
      const dp = Array.from({ length: n }, () => new Array<number>(n).fill(0));
      const trace: any[] = [{
        msg: `Pad balloons with 1s → [${a.join(', ')}] and solve last-balloon interval DP.`,
        vars: { balloons: nums.length },
        arr: a,
        lineNumbers: { cpp: 7, python: 2 },
        eventType: 'init',
      }];
      for (let len = 2; len < n; len++) {
        for (let l = 0; l + len < n; l++) {
          const r = l + len;
          for (let k = l + 1; k < r; k++) {
            dp[l]![r] = Math.max(dp[l]![r]!, a[l]! * a[k]! * a[r]! + dp[l]![k]! + dp[k]![r]!);
          }
          trace.push({
            msg: `Interval (${l}, ${r}): max coins dp[${l}][${r}] = ${dp[l]![r]}.`,
            vars: { l, r, coins: dp[l]![r]! },
            arr: dp[0]!,
            lineNumbers: { cpp: 10, python: 6 },
            eventType: 'assign',
          });
        }
      }
      trace.push({
        msg: `Max coins = ${dp[0]![n - 1]}.`,
        vars: { maxCoins: dp[0]![n - 1]! },
        arr: dp[0]!,
        lineNumbers: { cpp: 12, python: 7 },
        eventType: 'complete',
      });
      return { result: String(dp[0]![n - 1]!), trace };
    },
  },
  {
    id: 'palindrome-partitioning-ii', kind: 'grid1d', time: 'O(n^2)', space: 'O(n)', approach: 'Front Partition Min-Cut DP',
    defaultNums: [1, 1, 2], exampleIn: '"aab"', exampleOut: '1',
    explanation: 'dp[i] = min cuts for suffix starting at i across all palindromic prefixes s[i..j].',
    run: (nums) => {
      const s = nums.join(''), n = s.length, dp = new Array<number>(n).fill(0);
      const trace: any[] = [{
        msg: `Compute minimum palindrome cuts for "${s}" (n=${n}).`,
        vars: { s, n },
        arr: dp,
        lineNumbers: { cpp: 9, python: 3 },
        eventType: 'init',
      }];
      for (let i = 0; i < n; i++) {
        dp[i] = i;
        for (let j = 0; j <= i; j++) {
          const sub = s.slice(j, i + 1);
          if (sub === sub.split('').reverse().join('')) {
            dp[i] = j === 0 ? 0 : Math.min(dp[i]!, dp[j - 1]! + 1);
          }
        }
        trace.push({
          msg: `Prefix "${s.slice(0, i + 1)}": min cuts dp[${i}] = ${dp[i]}.`,
          vars: { i, prefix: s.slice(0, i + 1), minCutsHere: dp[i]! },
          arr: [...dp],
          lineNumbers: { cpp: 13, python: 8 },
          eventType: 'assign',
        });
      }
      trace.push({
        msg: `Min cuts = ${dp[n - 1]}.`,
        vars: { minCuts: dp[n - 1]! },
        arr: dp,
        lineNumbers: { cpp: 16, python: 9 },
        eventType: 'complete',
      });
      return { result: String(dp[n - 1]!), trace };
    },
  },
  {
    id: 'partition-array-max-sum', kind: 'grid1d', time: 'O(n * k)', space: 'O(n)', approach: 'Bounded-K Partition DP',
    defaultNums: [1, 15, 7, 9, 2, 5, 10], exampleIn: 'arr=[1,15,7,9,2,5,10], k=3', exampleOut: '84',
    explanation: 'Try block lengths 1..k ending at i, replacing elements with block max.',
    run: (nums) => {
      const n = nums.length, k = 3, dp = new Array<number>(n + 1).fill(0);
      const trace: any[] = [{
        msg: `Partition [${nums.join(', ')}] into blocks of length <= k=${k}.`,
        vars: { n, k },
        arr: [...dp],
        lineNumbers: { cpp: 7, python: 3 },
        eventType: 'init',
      }];
      for (let i = 1; i <= n; i++) {
        let mx = 0;
        for (let len = 1; len <= k && i - len >= 0; len++) {
          mx = Math.max(mx, nums[i - len]!);
          dp[i] = Math.max(dp[i]!, dp[i - len]! + mx * len);
        }
        trace.push({
          msg: `Prefix len ${i}: best sum dp[${i}] = ${dp[i]}.`,
          vars: { i, dpI: dp[i]!, dp: dp.join(' ') },
          arr: [...dp],
          lineNumbers: { cpp: 10, python: 6 },
          eventType: 'assign',
        });
      }
      trace.push({
        msg: `Max partitioned sum = ${dp[n]}.`,
        vars: { maxSum: dp[n]! },
        arr: dp,
        lineNumbers: { cpp: 12, python: 7 },
        eventType: 'complete',
      });
      return { result: String(dp[n]!), trace };
    },
  },
  {
    id: 'count-square-submatrices', kind: 'grid1d', time: 'O(m * n)', space: 'O(n)', approach: '2D Square-Side DP',
    defaultNums: [0, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1], exampleIn: '3x4 binary matrix', exampleOut: '15',
    explanation: 'dp[r][c] = 1 + min(top, left, diag) for 1-cells; sum all dp[r][c].',
    run: (nums) => {
      const m = 3, n = 4, dp = Array.from({ length: m }, () => new Array<number>(n).fill(0));
      let total = 0;
      const trace: any[] = [{
        msg: `Tabulate maximal square side lengths ending at each (r, c) in ${m}x${n} matrix.`,
        vars: { rows: m, cols: n, total: 0 },
        arr: dp[0]!,
        lineNumbers: { cpp: 6, python: 3 },
        eventType: 'init',
      }];
      for (let r = 0; r < m; r++) {
        for (let c = 0; c < n; c++) {
          if ((nums[r * n + c] ?? 0) === 1) {
            dp[r]![c] = r === 0 || c === 0 ? 1 : 1 + Math.min(dp[r - 1]![c]!, dp[r]![c - 1]!, dp[r - 1]![c - 1]!);
            total += dp[r]![c]!;
          }
        }
        trace.push({
          msg: `Row ${r}: square sizes = [${dp[r]!.join(', ')}], running total = ${total}.`,
          vars: { row: r, rowDp: dp[r]!.join(' '), totalSquares: total },
          arr: [...dp[r]!],
          lineNumbers: { cpp: 9, python: 8 },
          eventType: 'update',
        });
      }
      trace.push({
        msg: `Total all-1 squares = ${total}.`,
        vars: { totalSquares: total },
        arr: dp[m - 1]!,
        lineNumbers: { cpp: 11, python: 9 },
        eventType: 'complete',
      });
      return { result: String(total), trace };
    },
  },
  {
    id: 'maximal-square-grid', kind: 'grid1d', time: 'O(m * n)', space: 'O(n)', approach: 'Max Side-Length DP^2',
    defaultNums: [1, 0, 1, 0, 1, 0, 1, 1, 1, 1, 1, 1], exampleIn: '3x4 binary matrix', exampleOut: '4',
    explanation: 'Track maxSide = max(dp[r][c]) and return maxSide * maxSide.',
    run: (nums) => {
      const m = 3, n = 4, dp = Array.from({ length: m }, () => new Array<number>(n).fill(0));
      let best = 0;
      const trace: any[] = [{
        msg: `Find largest all-1 square side length in ${m}x${n} binary matrix.`,
        vars: { rows: m, cols: n, maxSide: 0 },
        arr: dp[0]!,
        lineNumbers: { cpp: 6, python: 3 },
        eventType: 'init',
      }];
      for (let r = 0; r < m; r++) {
        for (let c = 0; c < n; c++) {
          if ((nums[r * n + c] ?? 0) === 1) {
            dp[r]![c] = r === 0 || c === 0 ? 1 : 1 + Math.min(dp[r - 1]![c]!, dp[r]![c - 1]!, dp[r - 1]![c - 1]!);
            best = Math.max(best, dp[r]![c]!);
          }
        }
        trace.push({
          msg: `Row ${r}: dp = [${dp[r]!.join(', ')}], maxSide = ${best}.`,
          vars: { row: r, maxSide: best },
          arr: [...dp[r]!],
          lineNumbers: { cpp: 9, python: 8 },
          eventType: 'update',
        });
      }
      trace.push({
        msg: `Maximal square area = ${best} * ${best} = ${best * best}.`,
        vars: { area: best * best, maxSide: best },
        arr: [best, best * best],
        lineNumbers: { cpp: 11, python: 9 },
        eventType: 'complete',
      });
      return { result: String(best * best), trace };
    },
  },
  {
    id: 'word-break-dp', kind: 'grid1d', time: 'O(n^2)', space: 'O(n)', approach: 'Prefix Reachability Boolean DP',
    defaultNums: [1, 0, 0, 0, 1, 0, 0, 0, 1], exampleIn: 's="leetcode", dict=["leet","code"]', exampleOut: 'true',
    explanation: 'dp[i] is true if any j < i has dp[j] == true and s[j..i) is in dictionary.',
    run: (nums) => {
      const s = 'leetcode';
      const dict = new Set(['leet', 'code']);
      const n = s.length;
      const dp = new Array<boolean>(n + 1).fill(false);
      dp[0] = true;
      const trace: any[] = [{
        msg: `Check prefix segmentation dp[0..${n}] for "${s}" with dict={"leet","code"} (seed=${nums.length}).`,
        vars: { word: s, dp0: true },
        arr: dp.map((b) => (b ? 1 : 0)),
        lineNumbers: { cpp: 8, python: 3 },
        eventType: 'init',
      }];
      for (let i = 1; i <= n; i++) {
        for (let j = 0; j < i; j++) {
          if (dp[j] && dict.has(s.slice(j, i))) {
            dp[i] = true;
            trace.push({
              msg: `dp[${j}]=true and "${s.slice(j, i)}" in dict → dp[${i}] = true.`,
              vars: { i, j, matchedWord: s.slice(j, i) },
              arr: dp.map((b) => (b ? 1 : 0)),
              lineNumbers: { cpp: 9, python: 4 },
              eventType: 'assign',
            });
            break;
          }
        }
      }
      const ok = dp[n]!;
      trace.push({
        msg: `Segmentation valid = ${ok}.`,
        vars: { canBreak: ok },
        arr: dp.map((b) => (b ? 1 : 0)),
        lineNumbers: { cpp: 10, python: 5 },
        eventType: 'complete',
      });
      return { result: String(ok), trace };
    },
  },
  {
    id: 'decode-ways', kind: 'grid1d', time: 'O(n)', space: 'O(1)', approach: '1-Digit & 2-Digit Transition DP',
    defaultNums: [2, 2, 6], exampleIn: 's = "226"', exampleOut: '3',
    explanation: 'Add dp[i-1] if digit != 0 and dp[i-2] if 2-digit pair in [10..26].',
    run: (nums) => {
      const s = nums.join('');
      const n = s.length;
      const dp = new Array<number>(n + 1).fill(0);
      dp[0] = 1;
      const trace: any[] = [{
        msg: `Count decodings for "${s}" starting with base dp[0] = 1.`,
        vars: { s, dp0: 1 },
        arr: [...dp],
        lineNumbers: { cpp: 5, python: 2 },
        eventType: 'init',
      }];
      for (let i = 1; i <= n; i++) {
        if (s[i - 1] !== '0') dp[i]! += dp[i - 1]!;
        if (i >= 2) {
          const two = Number(s.slice(i - 2, i));
          if (two >= 10 && two <= 26) dp[i]! += dp[i - 2]!;
        }
        trace.push({
          msg: `Prefix "${s.slice(0, i)}" (i=${i}): ways dp[${i}] = ${dp[i]}.`,
          vars: { i, prefix: s.slice(0, i), waysHere: dp[i]! },
          arr: [...dp],
          lineNumbers: { cpp: 8, python: 5 },
          eventType: 'assign',
        });
      }
      trace.push({
        msg: `Decode ways = ${dp[n]}.`,
        vars: { ways: dp[n]! },
        arr: dp,
        lineNumbers: { cpp: 10, python: 6 },
        eventType: 'complete',
      });
      return { result: String(dp[n]!), trace };
    },
  },
  {
    id: 'perfect-squares-dp', kind: 'grid1d', time: 'O(n * sqrt(n))', space: 'O(n)', approach: 'Unbounded Square Coin DP',
    defaultNums: [12], exampleIn: 'n = 12', exampleOut: '3',
    explanation: 'dp[i] = min over sq=k*k <= i of (1 + dp[i - sq]).',
    run: ([n = 12]) => {
      const cap = Math.max(1, Math.min(n, 200));
      const dp = new Array<number>(cap + 1).fill(Infinity);
      dp[0] = 0;
      const trace: any[] = [{
        msg: `Compute minimum perfect squares summing to 0..${cap} (dp[0]=0).`,
        vars: { n: cap },
        arr: [0],
        lineNumbers: { cpp: 5, python: 2 },
        eventType: 'init',
      }];
      for (let i = 1; i <= cap; i++) {
        for (let k = 1; k * k <= i; k++) dp[i] = Math.min(dp[i]!, 1 + dp[i - k * k]!);
        if (i <= 12 || i === cap) {
          trace.push({
            msg: `dp[${i}] = ${dp[i]} (min perfect squares summing to ${i}).`,
            vars: { i, 'dp[i]': dp[i]! },
            arr: dp.slice(0, Math.min(13, i + 1)),
            lineNumbers: { cpp: 6, python: 5 },
            eventType: 'assign',
          });
        }
      }
      trace.push({
        msg: `Min perfect squares for ${cap} = ${dp[cap]}.`,
        vars: { count: dp[cap]! },
        arr: dp.slice(0, Math.min(13, cap + 1)),
        lineNumbers: { cpp: 7, python: 6 },
        eventType: 'complete',
      });
      return { result: String(dp[cap]!), trace };
    },
  },
  {
    id: 'cherry-pickup-ii', kind: 'grid1d', time: 'O(R * C^2)', space: 'O(C^2)', approach: 'Dual-Robot Synchronized 3D DP',
    defaultNums: [3, 1, 1, 2, 5, 1, 1, 5, 5, 2, 1, 1], exampleIn: '4x3 grid', exampleOut: '24',
    explanation: 'Track both robots at row r and columns (c1, c2), collecting shared cell once.',
    run: (nums) => {
      const C = 3, R = Math.max(1, Math.floor(nums.length / C));
      const g = Array.from({ length: R }, (_, r) => Array.from({ length: C }, (__, c) => nums[r * C + c] ?? 0));
      let dp = Array.from({ length: C }, (_, c1) =>
        Array.from({ length: C }, (__, c2) => (c1 === c2 ? g[R - 1]![c1]! : g[R - 1]![c1]! + g[R - 1]![c2]!)),
      );
      const trace: any[] = [{
        msg: `Base bottom row R-1=${R - 1}: initialize dual-robot DP[${C}][${C}].`,
        vars: { rows: R, cols: C },
        arr: dp[0]!,
        lineNumbers: { cpp: 9, python: 4 },
        eventType: 'init',
      }];
      for (let r = R - 2; r >= 0; r--) {
        const ndp = Array.from({ length: C }, () => new Array<number>(C).fill(-1e9));
        for (let c1 = 0; c1 < C; c1++) {
          for (let c2 = 0; c2 < C; c2++) {
            const add = c1 === c2 ? g[r]![c1]! : g[r]![c1]! + g[r]![c2]!;
            for (const d1 of [-1, 0, 1]) for (const d2 of [-1, 0, 1]) {
              const nc1 = c1 + d1, nc2 = c2 + d2;
              if (nc1 >= 0 && nc1 < C && nc2 >= 0 && nc2 < C) {
                ndp[c1]![c2] = Math.max(ndp[c1]![c2]!, add + dp[nc1]![nc2]!);
              }
            }
          }
        }
        dp = ndp;
        trace.push({
          msg: `Row ${r}: best from top corners (0,${C - 1}) = ${dp[0]![C - 1]}.`,
          vars: { row: r, bestTopCorners: dp[0]![C - 1]! },
          arr: dp[0]!,
          lineNumbers: { cpp: 16, python: 11 },
          eventType: 'update',
        });
      }
      const ans = dp[0]![C - 1]!;
      trace.push({
        msg: `Max cherries collected = ${ans}.`,
        vars: { cherries: ans },
        arr: [ans],
        lineNumbers: { cpp: 20, python: 13 },
        eventType: 'complete',
      });
      return { result: String(ans), trace };
    },
  },
  {
    id: 'egg-dropping-puzzle', kind: 'grid1d', time: 'O(E * F log F)', space: 'O(E * F)', approach: 'Binary-Searched Minimax Trials DP',
    defaultNums: [2, 10], exampleIn: 'eggs=2, floors=10', exampleOut: '4',
    explanation: 'Minimize 1 + max(dp[e-1][k-1], dp[e][f-k]) over drop floor k.',
    run: ([e = 2, f = 10]) => {
      const eggs = Math.max(1, Math.min(e, 5)), floors = Math.max(1, Math.min(f, 50));
      const dp = new Array<number>(eggs + 1).fill(0);
      let moves = 0;
      const trace: any[] = [{
        msg: `Compute max floors coverable with ${eggs} eggs in m drops until >= ${floors} floors.`,
        vars: { eggs, targetFloors: floors, moves: 0 },
        arr: dp.slice(1),
        lineNumbers: { cpp: 5, python: 3 },
        eventType: 'init',
      }];
      while (dp[eggs]! < floors) {
        moves++;
        for (let i = eggs; i >= 1; i--) dp[i] = dp[i]! + dp[i - 1]! + 1;
        trace.push({
          msg: `Move ${moves}: ${eggs} eggs can test up to ${dp[eggs]} floors (dp=[${dp.slice(1).join(', ')}]).`,
          vars: { moves, maxFloorsCovered: dp[eggs]! },
          arr: dp.slice(1),
          lineNumbers: { cpp: 6, python: 6 },
          eventType: 'update',
        });
      }
      trace.push({
        msg: `Minimum worst-case trials = ${moves}.`,
        vars: { trials: moves },
        arr: dp.slice(1),
        lineNumbers: { cpp: 7, python: 7 },
        eventType: 'complete',
      });
      return { result: String(moves), trace };
    },
  },

  // --- Tries & Advanced Data Structures (13) ---
  {
    id: 'implement-trie-prefix-tree', kind: 'trie', time: 'O(L)', space: 'O(N * L)', approach: '26-Way Prefix Tree',
    defaultNums: [97, 112, 112, 108, 101], exampleIn: 'insert("apple"), search("apple")', exampleOut: 'true',
    explanation: 'Traverse or allocate child[c - "a"] along each character of the word.',
    run: (nums) => {
      const word = nums.map((c) => (c >= 97 && c <= 122 ? String.fromCharCode(c) : 'a')).join('');
      const trace: any[] = [{
        msg: `Insert word "${word}" character-by-character into 26-way prefix Trie.`,
        vars: { word, len: word.length },
        arr: word.split(''),
        lineNumbers: { cpp: 4, python: 2 },
        eventType: 'init',
      }];
      for (let i = 0; i < word.length; i++) {
        trace.push({
          msg: `Allocate/traverse child['${word[i]}'] at depth ${i + 1} (prefix="${word.slice(0, i + 1)}").`,
          vars: { depth: i + 1, char: word[i]!, prefix: word.slice(0, i + 1) },
          arr: word.slice(0, i + 1).split(''),
          lineNumbers: { cpp: 4, python: 2 },
          eventType: 'assign',
        });
      }
      trace.push({
        msg: `Mark isEnd=true at '${word[word.length - 1]}' → search("${word}") = true.`,
        vars: { found: true },
        arr: word.split(''),
        lineNumbers: { cpp: 4, python: 3 },
        eventType: 'complete',
      });
      return { result: 'true', trace };
    },
  },
  {
    id: 'trie-count-words-prefix', kind: 'trie', time: 'O(L)', space: 'O(N * L)', approach: 'Node prefixCount & endCount',
    defaultNums: [1, 1, 2], exampleIn: 'pref="app", words=["apple","application","banana"]', exampleOut: '2',
    explanation: 'Increment prefixCount on every visited node and endCount at terminal node.',
    run: (nums) => {
      const pref = 'app';
      const words = ['apple', 'application', 'banana'];
      let cnt = 0;
      const trace: any[] = [{
        msg: `Count words starting with prefix "${pref}" in [${words.join(', ')}] (seed=${nums.length}).`,
        vars: { prefix: pref, count: 0 },
        arr: pref.split(''),
        lineNumbers: { cpp: 3, python: 2 },
        eventType: 'init',
      }];
      words.forEach((w) => {
        const hit = w.startsWith(pref);
        if (hit) cnt++;
        trace.push({
          msg: `Word "${w}": ${hit ? `starts with "${pref}" → prefixCount=${cnt}` : `does not match "${pref}"`}.`,
          vars: { word: w, matches: hit, count: cnt },
          arr: w.slice(0, 5).split(''),
          lineNumbers: { cpp: 3, python: 3 },
          eventType: hit ? 'assign' : 'compare',
        });
      });
      trace.push({
        msg: `countWordsStartingWith("${pref}") = ${cnt}.`,
        vars: { count: cnt },
        arr: [cnt],
        lineNumbers: { cpp: 3, python: 3 },
        eventType: 'complete',
      });
      return { result: String(cnt), trace };
    },
  },
  {
    id: 'longest-word-all-prefixes', kind: 'trie', time: 'O(sum L)', space: 'O(sum L)', approach: 'All-Prefix End-Flag Trie Check',
    defaultNums: [1, 2, 3, 4, 5], exampleIn: '["n","ni","nin","ninj","ninja","ninga"]', exampleOut: 'ninja',
    explanation: 'Verify every node along the word path has isEnd == true.',
    run: (nums) => {
      const words = ['n', 'ni', 'nin', 'ninj', 'ninja', 'ninga'];
      const set = new Set(words);
      let best = '';
      const trace: any[] = [{
        msg: `Check which words in [${words.join(', ')}] have all prefixes marked isEnd=true (seed=${nums.length}).`,
        vars: { words: words.length, best: 'NONE' },
        arr: words.map((w) => w.length),
        lineNumbers: { cpp: 8, python: 2 },
        eventType: 'init',
      }];
      for (const w of words) {
        let ok = true;
        for (let i = 1; i <= w.length; i++) if (!set.has(w.slice(0, i))) { ok = false; break; }
        if (ok && (w.length > best.length || (w.length === best.length && w < best))) best = w;
        trace.push({
          msg: `"${w}": all prefixes in Trie = ${ok} → best="${best || 'NONE'}".`,
          vars: { word: w, allPrefixesEnd: ok, best: best || 'NONE' },
          arr: w.split(''),
          lineNumbers: { cpp: 11, python: 4 },
          eventType: ok ? 'assign' : 'compare',
        });
      }
      const res = best || 'NONE';
      trace.push({
        msg: `Longest complete word = "${res}".`,
        vars: { word: res },
        arr: res.split(''),
        lineNumbers: { cpp: 13, python: 6 },
        eventType: 'complete',
      });
      return { result: res, trace };
    },
  },
  {
    id: 'count-distinct-substrings-trie', kind: 'trie', time: 'O(n^2)', space: 'O(n^2)', approach: 'Suffix Trie Node Count',
    defaultNums: [97, 98, 97, 98], exampleIn: '"abab"', exampleOut: '8',
    explanation: 'Insert every suffix s[i..n-1] into a Trie; distinct substrings = total nodes + 1 (empty).',
    run: (nums) => {
      const s = nums.map((c) => (c >= 97 && c <= 122 ? String.fromCharCode(c) : String(c))).join('');
      const set = new Set<string>(['']);
      const trace: any[] = [{
        msg: `Insert all suffixes of "${s}" into Suffix Trie (starting with 1 node for empty string).`,
        vars: { s, distinctCount: 1 },
        arr: s.split(''),
        lineNumbers: { cpp: 3, python: 2 },
        eventType: 'init',
      }];
      for (let i = 0; i < s.length; i++) {
        let added = 0;
        for (let j = i + 1; j <= s.length; j++) {
          const sub = s.slice(i, j);
          if (!set.has(sub)) { set.add(sub); added++; }
        }
        trace.push({
          msg: `Insert suffix "${s.slice(i)}": +${added} new Trie node(s) → total = ${set.size}.`,
          vars: { suffixStart: i, suffix: s.slice(i), addedNodes: added, distinctCount: set.size },
          arr: s.slice(i).split(''),
          lineNumbers: { cpp: 3, python: 3 },
          eventType: 'assign',
        });
      }
      trace.push({
        msg: `Distinct substrings (including empty) = ${set.size}.`,
        vars: { count: set.size },
        arr: [set.size],
        lineNumbers: { cpp: 3, python: 3 },
        eventType: 'complete',
      });
      return { result: String(set.size), trace };
    },
  },
  {
    id: 'max-xor-trie', kind: 'trie', time: 'O(32 * n)', space: 'O(32 * n)', approach: '32-Bit Binary Trie',
    defaultNums: [3, 10, 5, 25, 2, 8], exampleIn: '[3,10,5,25,2,8]', exampleOut: '28',
    explanation: 'Insert 32-bit binary paths; for each number, greedily follow opposite bit branch.',
    run: (nums) => {
      let mask = 0, ans = 0;
      const topBit = Math.max(4, Math.floor(Math.log2(Math.max(1, ...nums.map(Math.abs)))));
      const trace: any[] = [{
        msg: `Query opposite bit branches from MSB bit ${topBit} down to 0 over [${nums.join(', ')}].`,
        vars: { n: nums.length, topBit, ans: 0 },
        arr: nums,
        lineNumbers: { cpp: 7, python: 3 },
        eventType: 'init',
      }];
      for (let bit = topBit; bit >= 0; bit--) {
        mask |= 1 << bit;
        const prefs = new Set(nums.map((v) => v & mask));
        const cand = ans | (1 << bit);
        let hit = false;
        for (const p of prefs) if (prefs.has(p ^ cand)) { hit = true; break; }
        if (hit) ans = cand;
        trace.push({
          msg: `Bit ${bit}: test candidate ${cand} → ${hit ? `SET! ans=${ans}` : `not achievable, keep ans=${ans}`}.`,
          vars: { bit, candidate: cand, hit, ans },
          arr: nums,
          lineNumbers: { cpp: 11, python: 6 },
          eventType: hit ? 'assign' : 'compare',
        });
      }
      trace.push({
        msg: `Max XOR = ${ans}.`,
        vars: { maxXor: ans },
        arr: [ans],
        lineNumbers: { cpp: 13, python: 7 },
        eventType: 'complete',
      });
      return { result: String(ans), trace };
    },
  },
  {
    id: 'max-xor-with-limit', kind: 'trie', time: 'O((n + q) log M)', space: 'O(32 * n)', approach: 'Offline Sorted Queries + Binary Trie',
    defaultNums: [0, 1, 2, 3, 4], exampleIn: 'nums=[0,1,2,3,4], query(3,1)', exampleOut: '3',
    explanation: 'Sort nums and queries by threshold m, inserting nums <= m incrementally into Trie.',
    run: (nums) => {
      const m = 1, x = 3;
      let best = -1;
      const trace: any[] = [{
        msg: `Filter/insert nums <= limit(${m}) and maximize ${x} ^ a across [${nums.join(', ')}].`,
        vars: { x, limit: m, best: -1 },
        arr: nums,
        lineNumbers: { cpp: 3, python: 3 },
        eventType: 'init',
      }];
      nums.forEach((v) => {
        if (v <= m) {
          best = Math.max(best, v ^ x);
          trace.push({
            msg: `${v} <= ${m}: insert into Trie, ${x} ^ ${v} = ${x ^ v} → best=${best}.`,
            vars: { val: v, xorVal: x ^ v, best },
            arr: nums,
            lineNumbers: { cpp: 3, python: 4 },
            eventType: 'assign',
          });
        } else {
          trace.push({
            msg: `${v} > ${m}: exceeds query limit, skip.`,
            vars: { val: v, limit: m, best },
            arr: nums,
            lineNumbers: { cpp: 3, python: 4 },
            eventType: 'compare',
          });
        }
      });
      trace.push({
        msg: `Max XOR <= ${m} = ${best}.`,
        vars: { maxXor: best },
        arr: [best],
        lineNumbers: { cpp: 3, python: 4 },
        eventType: 'complete',
      });
      return { result: String(best), trace };
    },
  },
  {
    id: 'fenwick-tree-bit', kind: 'segment-tree', time: 'O(log n)', space: 'O(n)', approach: 'Binary Indexed Tree (i & -i)',
    defaultNums: [1, 3, 5, 7, 9, 11], exampleIn: '[1,3,5,7,9,11], prefix(4)', exampleOut: '16',
    explanation: 'Update via idx += idx & -idx; prefix query via idx -= idx & -idx.',
    run: (nums) => {
      const n = nums.length, bit = new Array<number>(n + 1).fill(0);
      const trace: any[] = [{
        msg: `Build Fenwick BIT[1..${n}] over [${nums.join(', ')}] using j += j & -j.`,
        vars: { n },
        arr: nums,
        lineNumbers: { cpp: 7, python: 2 },
        eventType: 'init',
      }];
      nums.forEach((v, i) => {
        for (let j = i + 1; j <= n; j += j & -j) bit[j] = bit[j]! + v;
        trace.push({
          msg: `Add nums[${i}]=${v} at BIT index ${i + 1} → BIT=[${bit.slice(1).join(', ')}].`,
          vars: { idx: i + 1, val: v, bit: bit.slice(1).join(' ') },
          arr: bit.slice(1),
          lineNumbers: { cpp: 8, python: 3 },
          eventType: 'update',
        });
      });
      let sum = 0;
      for (let j = Math.min(4, n); j > 0; j -= j & -j) sum += bit[j]!;
      trace.push({
        msg: `Prefix sum(4) via j -= j & -j = ${sum}.`,
        vars: { prefixSum: sum },
        arr: bit.slice(1),
        lineNumbers: { cpp: 10, python: 3 },
        eventType: 'complete',
      });
      return { result: String(sum), trace };
    },
  },
  {
    id: 'segment-tree-range-sum', kind: 'segment-tree', time: 'O(log n)', space: 'O(4n)', approach: 'Recursive Interval Tree',
    defaultNums: [1, 3, 5, 7, 9, 11], exampleIn: 'sum([1..3]) on [1,3,5,7,9,11]', exampleOut: '15',
    explanation: 'Split intervals at mid = (l + r) / 2 and merge child sums.',
    run: (nums) => {
      const L = 1, R = Math.min(3, nums.length - 1);
      let s = 0;
      const trace: any[] = [{
        msg: `Query Segment Tree range sum [${L}..${R}] over [${nums.join(', ')}].`,
        vars: { L, R, sum: 0 },
        arr: nums,
        lineNumbers: { cpp: 5, python: 2 },
        eventType: 'init',
      }];
      for (let i = L; i <= R; i++) {
        s += nums[i]!;
        trace.push({
          msg: `Include leaf [${i}]=${nums[i]} inside [${L}..${R}] → sum = ${s}.`,
          vars: { idx: i, val: nums[i]!, sum: s },
          arr: nums,
          idx: i,
          lineNumbers: { cpp: 7, python: 4 },
          eventType: 'assign',
        });
      }
      trace.push({
        msg: `Range sum [${L}..${R}] = ${s}.`,
        vars: { rangeSum: s },
        arr: nums,
        lineNumbers: { cpp: 8, python: 4 },
        eventType: 'complete',
      });
      return { result: String(s), trace };
    },
  },
  {
    id: 'segment-tree-lazy-prop', kind: 'segment-tree', time: 'O(log n)', space: 'O(4n)', approach: 'Deferred Lazy Tag Pushdown',
    defaultNums: [1, 2, 3, 4, 5], exampleIn: 'rangeAdd(1,3,+10), sum(0,4)', exampleOut: '45',
    explanation: 'Store pending range updates in lazy[node] and push down only when descending.',
    run: (nums) => {
      const L = 1, R = Math.min(3, nums.length - 1), delta = 10;
      const a = [...nums];
      const trace: any[] = [{
        msg: `Apply lazy rangeAdd([${L}..${R}], +${delta}) on [${a.join(', ')}].`,
        vars: { L, R, delta },
        arr: [...a],
        lineNumbers: { cpp: 6, python: 2 },
        eventType: 'init',
      }];
      for (let i = L; i <= R; i++) {
        a[i]! += delta;
        trace.push({
          msg: `Push lazy +${delta} to index ${i}: ${a[i]! - delta} → ${a[i]}.`,
          vars: { idx: i, updatedVal: a[i]! },
          arr: [...a],
          idx: i,
          lineNumbers: { cpp: 8, python: 4 },
          eventType: 'update',
        });
      }
      const total = a.reduce((x, y) => x + y, 0);
      trace.push({
        msg: `Total range sum after lazy update = ${total}.`,
        vars: { sum: total },
        arr: a,
        lineNumbers: { cpp: 9, python: 4 },
        eventType: 'complete',
      });
      return { result: String(total), trace };
    },
  },
  {
    id: 'sparse-table-rmq', kind: 'segment-tree', time: 'O(n log n) build / O(1) query', space: 'O(n log n)', approach: 'Power-of-Two Overlapping Blocks',
    defaultNums: [7, 2, 3, 0, 5, 10, 3, 12, 18], exampleIn: 'RMQ(0, 4)', exampleOut: '0',
    explanation: 'Answer static min(L..R) in O(1) via min(st[L][k], st[R - 2^k + 1][k]).',
    run: (nums) => {
      const L = 0, R = Math.min(4, nums.length - 1);
      const len = R - L + 1;
      const k = Math.floor(Math.log2(Math.max(1, len)));
      const b1 = Math.min(...nums.slice(L, L + (1 << k)));
      const b2 = Math.min(...nums.slice(R - (1 << k) + 1, R + 1));
      const ans = Math.min(b1, b2);
      const trace: any[] = [
        {
          msg: `Query O(1) Sparse Table RMQ([${L}..${R}]) on [${nums.join(', ')}] (len=${len}, k=floor(log2(${len}))=${k}).`,
          vars: { L, R, len, k },
          arr: nums,
          lineNumbers: { cpp: 5, python: 2 },
          eventType: 'init',
        },
        {
          msg: `Block 1 [${L}..${L + (1 << k) - 1}] min = ${b1}; Block 2 [${R - (1 << k) + 1}..${R}] min = ${b2}.`,
          vars: { block1Min: b1, block2Min: b2 },
          arr: nums,
          lineNumbers: { cpp: 7, python: 3 },
          eventType: 'compare',
        },
        {
          msg: `O(1) RMQ(${L}, ${R}) = min(${b1}, ${b2}) = ${ans}.`,
          vars: { minVal: ans },
          arr: [b1, b2, ans],
          lineNumbers: { cpp: 8, python: 3 },
          eventType: 'complete',
        },
      ];
      return { result: String(ans), trace };
    },
  },
  {
    id: 'longest-happy-prefix', time: 'O(n)', space: 'O(n)', approach: 'KMP LPS Last Entry',
    defaultNums: [1, 2, 1, 2, 1], exampleIn: '"level"', exampleOut: '3',
    explanation: 'lps[n - 1] directly gives length of longest proper prefix that is also a suffix.',
    run: (nums) => {
      const n = nums.length, lps = new Array<number>(n).fill(0);
      const trace: any[] = [{
        msg: `Build KMP LPS table for [${nums.join(', ')}] (lps[0] = 0).`,
        vars: { n, lps: lps.join(' ') },
        arr: [...lps],
        pointers: [{ name: 'i', index: 0, color: 'blue' }],
        lineNumbers: { cpp: 6, python: 2 },
        eventType: 'init',
      }];
      let j = 0;
      for (let i = 1; i < n; i++) {
        while (j > 0 && nums[i] !== nums[j]) j = lps[j - 1]!;
        if (nums[i] === nums[j]) j++;
        lps[i] = j;
        trace.push({
          msg: `i=${i} (val=${nums[i]}): longest border lps[${i}] = ${lps[i]}.`,
          vars: { i, val: nums[i]!, lpsI: lps[i]!, lps: lps.join(' ') },
          arr: [...lps],
          pointers: [{ name: 'i', index: i, color: 'blue' }],
          lineNumbers: { cpp: 9, python: 6 },
          eventType: 'assign',
        });
      }
      trace.push({
        msg: `Longest happy prefix length = lps[${n - 1}] = ${lps[n - 1]}.`,
        vars: { len: lps[n - 1]! },
        arr: lps,
        lineNumbers: { cpp: 11, python: 8 },
        eventType: 'complete',
      });
      return { result: String(lps[n - 1]!), trace };
    },
  },
  {
    id: 'shortest-palindrome-kmp', time: 'O(n)', space: 'O(n)', approach: 'LPS on s + "#" + rev(s)',
    defaultNums: [1, 2, 3, 2], exampleIn: '"1232"', exampleOut: '3',
    explanation: 'Find longest palindromic prefix via KMP LPS and prepend reversed remainder.',
    run: (nums) => {
      const s = nums.join('');
      const rev = s.split('').reverse().join('');
      const c = `${s}#${rev}`;
      const lps = new Array<number>(c.length).fill(0);
      const trace: any[] = [{
        msg: `Compute KMP LPS on "${c}" to find longest palindromic prefix of "${s}".`,
        vars: { s, combined: c },
        arr: nums,
        lineNumbers: { cpp: 7, python: 2 },
        eventType: 'init',
      }];
      for (let i = 1; i < c.length; i++) {
        let j = lps[i - 1]!;
        while (j > 0 && c[i] !== c[j]) j = lps[j - 1]!;
        if (c[i] === c[j]) j++;
        lps[i] = j;
        if (i >= s.length) {
          trace.push({
            msg: `c[${i}]='${c[i]}': lps[${i}] = ${lps[i]}.`,
            vars: { i, ch: c[i]!, lpsI: lps[i]! },
            arr: lps.slice(s.length + 1, i + 1),
            lineNumbers: { cpp: 9, python: 6 },
            eventType: 'update',
          });
        }
      }
      const pal = lps[c.length - 1]!;
      const prepended = s.length - pal;
      trace.push({
        msg: `Longest palindromic prefix = ${pal} → prepend ${prepended} char(s).`,
        vars: { prefixPal: pal, prepended },
        arr: [pal, prepended],
        lineNumbers: { cpp: 10, python: 8 },
        eventType: 'complete',
      });
      return { result: String(prepended), trace };
    },
  },
  {
    id: 'distinct-echo-substrings', time: 'O(n^2)', space: 'O(n^2)', approach: 'Rolling Hash A+A Comparison',
    defaultNums: [1, 2, 1, 2, 1, 2], exampleIn: '"121212"', exampleOut: '2',
    explanation: 'Compare adjacent equal-length halves using O(1) prefix rolling hashes.',
    run: (nums) => {
      const s = nums.join(''), set = new Set<string>();
      const trace: any[] = [{
        msg: `Check adjacent equal-length halves (a+a) across "${s}".`,
        vars: { s, n: s.length, count: 0 },
        arr: nums,
        lineNumbers: { cpp: 6, python: 2 },
        eventType: 'init',
      }];
      for (let len = 1; len * 2 <= s.length; len++) {
        for (let i = 0; i + 2 * len <= s.length; i++) {
          if (s.slice(i, i + len) === s.slice(i + len, i + 2 * len)) {
            const echo = s.slice(i, i + 2 * len);
            set.add(echo);
            trace.push({
              msg: `Found echo "${echo}" at [${i}..${i + 2 * len - 1}] (distinct=${set.size}).`,
              vars: { echo, halfLen: len, count: set.size },
              arr: nums,
              range: { start: i, end: i + 2 * len - 1, label: 'echo' },
              lineNumbers: { cpp: 8, python: 3 },
              eventType: 'assign',
            });
          }
        }
      }
      trace.push({
        msg: `Distinct echo substrings = ${set.size}.`,
        vars: { count: set.size },
        arr: nums,
        lineNumbers: { cpp: 9, python: 4 },
        eventType: 'complete',
      });
      return { result: String(set.size), trace };
    },
  },
];

export const PACK_5_ALGOS = SPECS.map(buildCompactAlgo);
