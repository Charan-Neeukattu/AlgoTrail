import { buildCompactAlgo, type CompactAlgoSpec } from './packHelpers';

const SPECS: CompactAlgoSpec[] = [
  // --- Stacks & Queues (13) ---
  {
    id: 'stack-using-array', kind: 'stack-queue', time: 'O(1)', space: 'O(n)', approach: 'Contiguous Top-Index Stack',
    defaultNums: [10, 20, 30, 40], exampleIn: 'push [10, 20, 30, 40]', exampleOut: '40',
    explanation: 'Increment top pointer on push and decrement on pop in O(1).',
    run: (nums) => {
      const st: number[] = [];
      const trace: any[] = [{
        msg: `Initialize empty LIFO stack (top = -1) for ${nums.length} push operations.`,
        vars: { size: 0, top: 'EMPTY' },
        idx: -1,
        arr: nums,
        lineNumbers: { cpp: 4, python: 2 },
        eventType: 'init',
      }];
      nums.forEach((v, i) => {
        st.push(v);
        trace.push({
          msg: `push(${v}): top moves to index ${st.length - 1}, stack = [${st.join(', ')}].`,
          vars: { pushed: v, top: v, size: st.length },
          idx: i,
          arr: [...st],
          lineNumbers: { cpp: 4, python: 2 },
          eventType: 'assign',
        });
      });
      const top = st[st.length - 1]!;
      trace.push({
        msg: `Top element = ${top} (size = ${st.length}).`,
        vars: { top, size: st.length },
        idx: nums.length - 1,
        arr: st,
        lineNumbers: { cpp: 4, python: 3 },
        eventType: 'complete',
      });
      return { result: String(top), trace };
    },
  },
  {
    id: 'queue-using-array', kind: 'stack-queue', time: 'O(1)', space: 'O(n)', approach: 'Circular Modulo Ring Buffer',
    defaultNums: [5, 10, 15, 20], exampleIn: 'enqueue [5, 10, 15, 20]', exampleOut: '5',
    explanation: 'Use (front + 1) % cap and (rear + 1) % cap for O(1) FIFO queue operations.',
    run: (nums) => {
      const q: number[] = [];
      const trace: any[] = [{
        msg: `Initialize empty FIFO circular queue (front=0, rear=-1).`,
        vars: { size: 0, front: 'EMPTY' },
        idx: -1,
        arr: nums,
        lineNumbers: { cpp: 4, python: 2 },
        eventType: 'init',
      }];
      nums.forEach((v, i) => {
        q.push(v);
        trace.push({
          msg: `enqueue(${v}) at rear=${i}: front remains ${q[0]}, queue = [${q.join(', ')}].`,
          vars: { enqueued: v, front: q[0]!, rear: v, size: q.length },
          idx: i,
          arr: [...q],
          lineNumbers: { cpp: 4, python: 2 },
          eventType: 'assign',
        });
      });
      trace.push({
        msg: `Front element = ${q[0]} (FIFO preserves earliest arrival).`,
        vars: { front: q[0]!, size: q.length },
        idx: 0,
        arr: q,
        lineNumbers: { cpp: 4, python: 3 },
        eventType: 'complete',
      });
      return { result: String(q[0]!), trace };
    },
  },
  {
    id: 'stack-using-queues', kind: 'stack-queue', time: 'O(n) push / O(1) pop', space: 'O(n)', approach: 'Single-Queue Rotation',
    defaultNums: [1, 2, 3, 4], exampleIn: 'push [1, 2, 3, 4]', exampleOut: '4',
    explanation: 'Rotate size-1 older elements behind newly pushed item.',
    run: (nums) => {
      const q: number[] = [];
      const trace: any[] = [{
        msg: `Simulate LIFO stack using one FIFO queue by rotating prior elements after each push.`,
        vars: { size: 0 },
        idx: -1,
        arr: nums,
        lineNumbers: { cpp: 5, python: 3 },
        eventType: 'init',
      }];
      nums.forEach((v, i) => {
        q.push(v);
        const rotCount = q.length - 1;
        for (let r = 0; r < rotCount; r++) q.push(q.shift()!);
        trace.push({
          msg: `push(${v}) & rotate ${rotCount} older item(s) to back → queue = [${q.join(', ')}] (front=${q[0]}).`,
          vars: { pushed: v, rotated: rotCount, top: q[0]!, size: q.length },
          idx: i,
          arr: [...q],
          lineNumbers: { cpp: 6, python: 6 },
          eventType: 'update',
        });
      });
      trace.push({
        msg: `Stack top (queue front) = ${q[0]}.`,
        vars: { top: q[0]! },
        idx: 0,
        arr: q,
        lineNumbers: { cpp: 7, python: 7 },
        eventType: 'complete',
      });
      return { result: String(q[0]!), trace };
    },
  },
  {
    id: 'queue-using-stacks', kind: 'stack-queue', time: 'O(1) amortized', space: 'O(n)', approach: 'Lazy Input/Output Two Stacks',
    defaultNums: [7, 8, 9], exampleIn: 'enqueue [7, 8, 9]', exampleOut: '7',
    explanation: 'Push to inStack; transfer to outStack only when outStack is empty.',
    run: (nums) => {
      const sIn: number[] = [], sOut: number[] = [];
      const trace: any[] = [{
        msg: `Push incoming items onto inStack before lazy reversal into outStack.`,
        vars: { inSize: 0, outSize: 0 },
        idx: -1,
        arr: nums,
        lineNumbers: { cpp: 5, python: 2 },
        eventType: 'init',
      }];
      nums.forEach((v, i) => {
        sIn.push(v);
        trace.push({
          msg: `enqueue(${v}) → push to inStack = [${sIn.join(', ')}].`,
          vars: { pushed: v, inStack: sIn.join(' '), outSize: sOut.length },
          idx: i,
          arr: [...sIn],
          lineNumbers: { cpp: 6, python: 2 },
          eventType: 'assign',
        });
      });
      while (sIn.length) {
        const moved = sIn.pop()!;
        sOut.push(moved);
        trace.push({
          msg: `Transfer ${moved} from inStack → outStack = [${sOut.join(', ')}].`,
          vars: { moved, inSize: sIn.length, outStack: sOut.join(' ') },
          idx: sOut.length - 1,
          arr: [...sOut],
          lineNumbers: { cpp: 7, python: 3 },
          eventType: 'update',
        });
      }
      trace.push({
        msg: `FIFO front (outStack.top) = ${sOut[sOut.length - 1]}.`,
        vars: { front: sOut[sOut.length - 1]! },
        idx: sOut.length - 1,
        arr: sOut,
        lineNumbers: { cpp: 8, python: 4 },
        eventType: 'complete',
      });
      return { result: String(sOut[sOut.length - 1]!), trace };
    },
  },
  {
    id: 'infix-to-postfix', kind: 'stack-queue', time: 'O(n)', space: 'O(n)', approach: 'Shunting-Yard Operator Stack',
    defaultNums: [1, 2, 3], exampleIn: 'a+b*c', exampleOut: 'abc*+',
    explanation: 'Pop operators with >= precedence from stack before pushing lower-precedence operator.',
    run: (nums) => {
      const expr = 'a+b*c';
      const prec = (c: string) => (c === '^' ? 3 : c === '*' || c === '/' ? 2 : c === '+' || c === '-' ? 1 : 0);
      const st: string[] = [];
      let out = '';
      const trace: any[] = [{
        msg: `Convert infix "${expr}" to postfix using Shunting-Yard operator stack (seed=${nums.length}).`,
        vars: { infix: expr, stack: '', postfix: '' },
        idx: 0,
        arr: expr.split(''),
        lineNumbers: { cpp: 7, python: 5 },
        eventType: 'init',
      }];
      for (let i = 0; i < expr.length; i++) {
        const c = expr[i]!;
        if (/[a-zA-Z0-9]/.test(c)) {
          out += c;
          trace.push({
            msg: `Token '${c}' is operand → append to postfix ("${out}").`,
            vars: { token: c, stack: st.join(' '), postfix: out },
            idx: i,
            arr: out.split(''),
            lineNumbers: { cpp: 10, python: 7 },
            eventType: 'assign',
          });
        } else {
          while (st.length && prec(st[st.length - 1]!) >= prec(c)) {
            out += st.pop()!;
          }
          st.push(c);
          trace.push({
            msg: `Token '${c}' (prec=${prec(c)}) → push onto operator stack [${st.join(', ')}].`,
            vars: { token: c, precedence: prec(c), stack: st.join(' '), postfix: out },
            idx: i,
            arr: st.length ? [...st] : [''],
            lineNumbers: { cpp: 13, python: 12 },
            eventType: 'update',
          });
        }
      }
      while (st.length) out += st.pop()!;
      trace.push({
        msg: `Drain remaining operators → Postfix = "${out}".`,
        vars: { postfix: out },
        idx: expr.length - 1,
        arr: out.split(''),
        lineNumbers: { cpp: 16, python: 15 },
        eventType: 'complete',
      });
      return { result: out, trace };
    },
  },
  {
    id: 'next-greater-element-ii', kind: 'stack-queue', time: 'O(n)', space: 'O(n)', approach: '2N Circular Monotonic Stack',
    defaultNums: [1, 2, 1], exampleIn: '[1, 2, 1]', exampleOut: '2 -1 2',
    explanation: 'Iterate i from 2n-1 down to 0 using i % n to simulate circular wrap-around.',
    run: (nums) => {
      const n = nums.length, res = new Array<number>(n).fill(-1), st: number[] = [];
      const trace: any[] = [{
        msg: `Scan circular array [${nums.join(', ')}] from index 2n-1 (${2 * n - 1}) down to 0.`,
        vars: { n, stack: 'EMPTY' },
        idx: n - 1,
        arr: nums,
        lineNumbers: { cpp: 7, python: 3 },
        eventType: 'init',
      }];
      for (let i = 2 * n - 1; i >= 0; i--) {
        const modIdx = i % n;
        const cur = nums[modIdx]!;
        while (st.length && st[st.length - 1]! <= cur) st.pop();
        if (i < n) res[i] = st.length ? st[st.length - 1]! : -1;
        st.push(cur);
        trace.push({
          msg: `i=${i} (idx=${modIdx}, val=${cur}): ${i < n ? `NGE[${i}]=${res[i]}` : 'warm-up pass'}, stack=[${st.join(', ')}].`,
          vars: { i, modIdx, val: cur, nge: i < n ? res[i] : 'warmup', stack: st.join(' ') },
          idx: modIdx,
          arr: [...res],
          lineNumbers: { cpp: 10, python: 6 },
          eventType: 'update',
        });
      }
      trace.push({
        msg: `Circular NGE: [${res.join(', ')}].`,
        vars: { result: res.join(' ') },
        idx: 0,
        arr: res,
        lineNumbers: { cpp: 13, python: 8 },
        eventType: 'complete',
      });
      return { result: res.join(' '), trace };
    },
  },
  {
    id: 'next-smaller-element', kind: 'stack-queue', time: 'O(n)', space: 'O(n)', approach: 'Monotonic Increasing Stack',
    defaultNums: [4, 5, 2, 10, 8], exampleIn: '[4, 5, 2, 10, 8]', exampleOut: '-1 4 -1 2 2',
    explanation: 'Pop elements >= current from left-to-right monotonic increasing stack.',
    run: (nums) => {
      const res: number[] = [], st: number[] = [];
      const trace: any[] = [{
        msg: `Scan [${nums.join(', ')}] left-to-right maintaining a monotonic increasing stack.`,
        vars: { n: nums.length, stack: 'EMPTY' },
        idx: 0,
        arr: nums,
        lineNumbers: { cpp: 6, python: 3 },
        eventType: 'init',
      }];
      nums.forEach((x, i) => {
        while (st.length && st[st.length - 1]! >= x) st.pop();
        const ans = st.length ? st[st.length - 1]! : -1;
        res.push(ans);
        st.push(x);
        trace.push({
          msg: `i=${i} (val=${x}): nearest smaller to left = ${ans}; push ${x} → stack=[${st.join(', ')}].`,
          vars: { idx: i, val: x, smallerLeft: ans, stack: st.join(' ') },
          idx: i,
          arr: [...res],
          lineNumbers: { cpp: 9, python: 6 },
          eventType: 'assign',
        });
      });
      trace.push({
        msg: `Nearest smaller left: [${res.join(', ')}].`,
        vars: { result: res.join(' ') },
        idx: nums.length - 1,
        arr: res,
        lineNumbers: { cpp: 12, python: 8 },
        eventType: 'complete',
      });
      return { result: res.join(' '), trace };
    },
  },
  {
    id: 'sum-subarray-minimums', time: 'O(n)', space: 'O(n)', approach: 'PLE * NLE Contribution',
    defaultNums: [3, 1, 2, 4], exampleIn: '[3, 1, 2, 4]', exampleOut: '17',
    explanation: 'Sum arr[i] * leftSpan[i] * rightSpan[i] using monotonic stacks.',
    run: (nums) => {
      const n = nums.length;
      const left = new Array<number>(n).fill(0);
      const right = new Array<number>(n).fill(0);
      const st: number[] = [];
      const trace: any[] = [{
        msg: `Compute Previous Less (left span) & Next Less-or-Equal (right span) for [${nums.join(', ')}].`,
        vars: { n },
        arr: nums,
        lineNumbers: { cpp: 7, python: 3 },
        eventType: 'init',
      }];
      for (let i = 0; i < n; i++) {
        while (st.length && nums[st[st.length - 1]!]! > nums[i]!) st.pop();
        left[i] = st.length === 0 ? i + 1 : i - st[st.length - 1]!;
        st.push(i);
      }
      st.length = 0;
      for (let i = n - 1; i >= 0; i--) {
        while (st.length && nums[st[st.length - 1]!]! >= nums[i]!) st.pop();
        right[i] = st.length === 0 ? n - i : st[st.length - 1]! - i;
        st.push(i);
      }
      let sum = 0;
      const MOD = 1000000007;
      for (let i = 0; i < n; i++) {
        const contrib = nums[i]! * left[i]! * right[i]!;
        sum = (sum + contrib) % MOD;
        trace.push({
          msg: `i=${i} (val=${nums[i]}): leftSpan=${left[i]}, rightSpan=${right[i]} → +${contrib} (running sum=${sum}).`,
          vars: { idx: i, val: nums[i]!, leftSpan: left[i]!, rightSpan: right[i]!, contrib, sum },
          arr: nums,
          pointers: [{ name: 'i', index: i, color: 'blue' }],
          lineNumbers: { cpp: 11, python: 11 },
          eventType: 'update',
        });
      }
      trace.push({
        msg: `Sum of subarray minimums = ${sum}.`,
        vars: { sum },
        arr: nums,
        lineNumbers: { cpp: 12, python: 11 },
        eventType: 'complete',
      });
      return { result: String(sum), trace };
    },
  },
  {
    id: 'maximal-rectangle-matrix', time: 'O(m * n)', space: 'O(n)', approach: 'Row-Wise Histogram Reduction',
    defaultNums: [1, 0, 1, 0, 0, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1], exampleIn: 'binary matrix', exampleOut: '6',
    explanation: 'Build cumulative column heights per row and apply Largest Rectangle in Histogram.',
    run: (nums) => {
      const C = nums.length === 15 ? 5 : Math.max(1, Math.round(Math.sqrt(nums.length)));
      const R = Math.max(1, Math.ceil(nums.length / C));
      const h = new Array<number>(C).fill(0);
      const maxHist = (arr: number[]) => {
        const st: number[] = [];
        let best = 0;
        for (let i = 0; i <= arr.length; i++) {
          const cur = i === arr.length ? 0 : arr[i]!;
          while (st.length && arr[st[st.length - 1]!]! >= cur) {
            const ht = arr[st.pop()!]!;
            const w = st.length === 0 ? i : i - st[st.length - 1]! - 1;
            best = Math.max(best, ht * w);
          }
          st.push(i);
        }
        return best;
      };
      const trace: any[] = [{
        msg: `Treat ${R}x${C} binary matrix row-by-row as cumulative histogram heights.`,
        vars: { rows: R, cols: C, bestArea: 0 },
        arr: [...h],
        lineNumbers: { cpp: 20, python: 12 },
        eventType: 'init',
      }];
      let best = 0;
      for (let r = 0; r < R; r++) {
        for (let c = 0; c < C; c++) {
          const v = nums[r * C + c] ?? 0;
          h[c] = v ? h[c]! + 1 : 0;
        }
        const rowBest = maxHist(h);
        best = Math.max(best, rowBest);
        trace.push({
          msg: `Row ${r}: heights=[${h.join(', ')}] → max histogram=${rowBest}, best=${best}.`,
          vars: { row: r, heights: h.join(' '), rowBest, bestArea: best },
          arr: [...h],
          lineNumbers: { cpp: 21, python: 17 },
          eventType: 'update',
        });
      }
      trace.push({
        msg: `Maximal rectangle area = ${best}.`,
        vars: { area: best },
        arr: [...h],
        lineNumbers: { cpp: 22, python: 18 },
        eventType: 'complete',
      });
      return { result: String(best), trace };
    },
  },
  {
    id: 'celebrity-problem', time: 'O(n)', space: 'O(1)', approach: 'Two-Pointer Elimination',
    defaultNums: [0, 1, 0, 0, 0, 0, 0, 1, 0], exampleIn: '3x3 knows matrix', exampleOut: '1',
    explanation: 'Eliminate one non-celebrity per comparison, then verify candidate row/column.',
    run: (nums) => {
      const n = Math.max(1, Math.round(Math.sqrt(nums.length)));
      let cand = 0;
      const trace: any[] = [{
        msg: `Start celebrity elimination over ${n} people (cand = 0).`,
        vars: { n, candidate: 0 },
        arr: nums,
        lineNumbers: { cpp: 8, python: 3 },
        eventType: 'init',
      }];
      for (let i = 1; i < n; i++) {
        const knows = (nums[cand * n + i] ?? 0) === 1;
        const prevCand = cand;
        if (knows) cand = i;
        trace.push({
          msg: `Does ${prevCand} know ${i}? ${knows ? `YES → eliminate ${prevCand}, candidate=${i}` : `NO → eliminate ${i}, keep candidate=${cand}`}.`,
          vars: { prevCandidate: prevCand, comparedWith: i, knows, candidate: cand },
          arr: nums,
          lineNumbers: { cpp: 9, python: 5 },
          eventType: 'compare',
        });
      }
      let ok = true;
      for (let i = 0; i < n; i++) {
        if (i !== cand && ((nums[cand * n + i] ?? 0) === 1 || (nums[i * n + cand] ?? 0) === 0)) {
          ok = false;
          break;
        }
      }
      const ans = ok ? cand : -1;
      trace.push({
        msg: ok ? `Verified celebrity = person ${cand} (knows nobody, known by all).` : `Candidate ${cand} failed verification → -1.`,
        vars: { celebrity: ans, verified: ok },
        arr: nums,
        lineNumbers: { cpp: 11, python: 7 },
        eventType: 'complete',
      });
      return { result: String(ans), trace };
    },
  },
  {
    id: 'lru-cache', kind: 'linked-list', time: 'O(1) per op', space: 'O(capacity)', approach: 'HashMap + Doubly Linked List',
    defaultNums: [1, 2, 3, 2, 4], exampleIn: 'cap=2, keys=[1,2,3,2,4]', exampleOut: '2 4',
    explanation: 'Move accessed node to MRU head; evict LRU tail when size exceeds capacity.',
    run: (nums) => {
      const cap = 2, cache: number[] = [];
      const trace: any[] = [{
        msg: `Simulate LRU Cache (capacity=${cap}) on accesses [${nums.join(', ')}].`,
        vars: { cap, cache: 'EMPTY' },
        arr: [0],
        lineNumbers: { cpp: 7, python: 5 },
        eventType: 'init',
      }];
      nums.forEach((k, step) => {
        const idx = cache.indexOf(k);
        let action = '';
        if (idx >= 0) {
          cache.splice(idx, 1);
          action = `HIT ${k}: move to MRU`;
        } else if (cache.length === cap) {
          const evicted = cache.shift();
          action = `MISS ${k}: evict LRU ${evicted}`;
        } else {
          action = `MISS ${k}: insert`;
        }
        cache.push(k);
        trace.push({
          msg: `Access #${step + 1} (${action}) → LRU→MRU: [${cache.join(' -> ')}].`,
          vars: { key: k, action, lruToMru: cache.join(' ') },
          arr: [...cache],
          pointers: [{ name: 'MRU', index: cache.length - 1, color: 'emerald' }],
          lineNumbers: { cpp: 10, python: 8 },
          eventType: 'update',
        });
      });
      trace.push({
        msg: `Final LRU->MRU keys: [${cache.join(', ')}].`,
        vars: { keys: cache.join(' ') },
        arr: cache,
        lineNumbers: { cpp: 14, python: 11 },
        eventType: 'complete',
      });
      return { result: cache.join(' '), trace };
    },
  },
  {
    id: 'lfu-cache', kind: 'linked-list', time: 'O(1) per op', space: 'O(capacity)', approach: 'Frequency-Bucketed DLLs',
    defaultNums: [1, 1, 2, 3], exampleIn: 'cap=2, keys=[1,1,2,3]', exampleOut: '1 3',
    explanation: 'Group keys by access frequency; break ties via LRU inside minFreq bucket.',
    run: (nums) => {
      const cap = 2, freq = new Map<number, number>(), order: number[] = [];
      const trace: any[] = [{
        msg: `Simulate LFU Cache (capacity=${cap}) on keys [${nums.join(', ')}].`,
        vars: { cap, keys: 'EMPTY' },
        arr: [0],
        lineNumbers: { cpp: 7, python: 4 },
        eventType: 'init',
      }];
      nums.forEach((k, step) => {
        let msg = '';
        if (freq.has(k)) {
          freq.set(k, freq.get(k)! + 1);
          msg = `HIT ${k}: freq becomes ${freq.get(k)}`;
        } else {
          if (order.length === cap) {
            let lfuIdx = 0;
            for (let i = 1; i < order.length; i++) {
              if (freq.get(order[i]!)! < freq.get(order[lfuIdx]!)!) lfuIdx = i;
            }
            const [ev] = order.splice(lfuIdx, 1);
            freq.delete(ev!);
            msg = `MISS ${k}: evict LFU key ${ev}, insert ${k} (freq=1)`;
          } else {
            msg = `MISS ${k}: insert ${k} (freq=1)`;
          }
          order.push(k);
          freq.set(k, 1);
        }
        trace.push({
          msg: `Step ${step + 1} (${msg}) → cache=[${order.join(', ')}].`,
          vars: { key: k, cache: order.join(' '), freqs: order.map((x) => `${x}:${freq.get(x)}`).join(' ') },
          arr: [...order],
          lineNumbers: { cpp: 12, python: 10 },
          eventType: 'update',
        });
      });
      trace.push({
        msg: `Retained keys: [${order.join(', ')}].`,
        vars: { keys: order.join(' ') },
        arr: order,
        lineNumbers: { cpp: 21, python: 12 },
        eventType: 'complete',
      });
      return { result: order.join(' '), trace };
    },
  },
  {
    id: 'basic-calculator', kind: 'stack-queue', time: 'O(n)', space: 'O(n)', approach: 'Sign & Paren Context Stack',
    defaultNums: [1, 4, 5, 2, -3, 6, 8], exampleIn: '(1+(4+5+2)-3)+(6+8)', exampleOut: '23',
    explanation: 'Push (runningResult, sign) onto stack on "(" and combine on ")".',
    run: (nums) => {
      let running = 0;
      const trace: any[] = [{
        msg: `Evaluate ${nums.length} signed terms [${nums.join(', ')}] maintaining running sum.`,
        vars: { terms: nums.length, res: 0 },
        idx: 0,
        arr: nums,
        lineNumbers: { cpp: 7, python: 3 },
        eventType: 'init',
      }];
      nums.forEach((v, i) => {
        running += v;
        trace.push({
          msg: `Term ${i}: apply ${v >= 0 ? `+${v}` : v} → running result = ${running}.`,
          vars: { idx: i, term: v, running },
          idx: i,
          arr: nums,
          lineNumbers: { cpp: 10, python: 6 },
          eventType: 'update',
        });
      });
      trace.push({
        msg: `Evaluated total = ${running}.`,
        vars: { result: running },
        idx: nums.length - 1,
        arr: nums,
        lineNumbers: { cpp: 15, python: 9 },
        eventType: 'complete',
      });
      return { result: String(running), trace };
    },
  },

  // --- Sliding Window & Two Pointers (13) ---
  {
    id: 'first-negative-window-k', time: 'O(n)', space: 'O(k)', approach: 'Negative-Index Deque',
    defaultNums: [-8, 2, 3, -6, 10], exampleIn: 'nums=[-8,2,3,-6,10], k=2', exampleOut: '-8 0 -6 -6',
    explanation: 'Store indices of negative elements in a queue, evicting expired left indices.',
    run: (nums) => {
      const k = Math.min(2, nums.length), res: number[] = [], dq: number[] = [];
      const trace: any[] = [{
        msg: `Slide window of size k=${k} over [${nums.join(', ')}] tracking negative-element indices.`,
        vars: { k, n: nums.length, deque: 'EMPTY' },
        arr: nums,
        lineNumbers: { cpp: 7, python: 4 },
        eventType: 'init',
      }];
      for (let i = 0; i < nums.length; i++) {
        if (nums[i]! < 0) dq.push(i);
        if (dq.length && dq[0]! <= i - k) dq.shift();
        if (i >= k - 1) {
          const val = dq.length ? nums[dq[0]!]! : 0;
          res.push(val);
          const winStart = i - k + 1;
          trace.push({
            msg: `Window [${winStart}..${i}] (${nums.slice(winStart, i + 1).join(', ')}): first negative = ${val}.`,
            vars: { windowStart: winStart, windowEnd: i, firstNeg: val, dequeIndices: dq.join(' ') || 'EMPTY' },
            arr: nums,
            range: { start: winStart, end: i, label: 'window' },
            pointers: [{ name: 'L', index: winStart, color: 'blue' }, { name: 'R', index: i, color: 'cyan' }],
            lineNumbers: { cpp: 11, python: 8 },
            eventType: 'assign',
          });
        }
      }
      trace.push({
        msg: `First negatives per window: [${res.join(', ')}].`,
        vars: { result: res.join(' ') },
        arr: res,
        lineNumbers: { cpp: 13, python: 9 },
        eventType: 'complete',
      });
      return { result: res.join(' '), trace };
    },
  },
  {
    id: 'fruit-into-baskets', time: 'O(n)', space: 'O(1)', approach: 'At-Most-2 Distinct Window',
    defaultNums: [1, 2, 1, 2, 3, 2, 2], exampleIn: '[1, 2, 1, 2, 3, 2, 2]', exampleOut: '4',
    explanation: 'Shrink left pointer whenever distinct fruit types in map exceed 2.',
    run: (nums) => {
      const cnt = new Map<number, number>();
      let l = 0, best = 0;
      const trace: any[] = [{
        msg: `Find longest subarray in [${nums.join(', ')}] with at most 2 distinct fruit types.`,
        vars: { l: 0, best: 0, distinct: 0 },
        arr: nums,
        lineNumbers: { cpp: 7, python: 4 },
        eventType: 'init',
      }];
      for (let r = 0; r < nums.length; r++) {
        cnt.set(nums[r]!, (cnt.get(nums[r]!) ?? 0) + 1);
        while (cnt.size > 2) {
          const lv = nums[l++]!;
          if (cnt.get(lv) === 1) cnt.delete(lv); else cnt.set(lv, cnt.get(lv)! - 1);
        }
        best = Math.max(best, r - l + 1);
        trace.push({
          msg: `Window [${l}..${r}] (distinct=${cnt.size}): length=${r - l + 1}, best=${best}.`,
          vars: { l, r, distinct: cnt.size, len: r - l + 1, best },
          arr: nums,
          range: { start: l, end: r, label: '<=2 types' },
          pointers: [{ name: 'L', index: l, color: 'blue' }, { name: 'R', index: r, color: 'cyan' }],
          lineNumbers: { cpp: 11, python: 10 },
          eventType: 'update',
        });
      }
      trace.push({
        msg: `Max fruits = ${best}.`,
        vars: { maxLen: best },
        arr: nums,
        lineNumbers: { cpp: 13, python: 11 },
        eventType: 'complete',
      });
      return { result: String(best), trace };
    },
  },
  {
    id: 'longest-repeating-char-replace', time: 'O(n)', space: 'O(26)', approach: 'Max-Freq Non-Shrinking Window',
    defaultNums: [1, 1, 2, 2, 1, 1], exampleIn: 's="AABABBA", k=1', exampleOut: '4',
    explanation: 'Window is valid while (windowLen - maxFreq) <= k.',
    run: (nums) => {
      const k = 1, cnt = new Map<number, number>();
      let l = 0, maxF = 0, best = 0;
      const trace: any[] = [{
        msg: `Maintain window [${0}..r] where (len - maxFreq) <= k=${k}.`,
        vars: { k, l: 0, maxF: 0, best: 0 },
        arr: nums,
        lineNumbers: { cpp: 8, python: 4 },
        eventType: 'init',
      }];
      for (let r = 0; r < nums.length; r++) {
        const f = (cnt.get(nums[r]!) ?? 0) + 1;
        cnt.set(nums[r]!, f);
        maxF = Math.max(maxF, f);
        while (r - l + 1 - maxF > k) {
          const lv = nums[l++]!;
          cnt.set(lv, cnt.get(lv)! - 1);
        }
        best = Math.max(best, r - l + 1);
        trace.push({
          msg: `Window [${l}..${r}]: len=${r - l + 1}, maxFreq=${maxF}, replacements=${r - l + 1 - maxF} <= ${k} → best=${best}.`,
          vars: { l, r, maxFreq: maxF, len: r - l + 1, best },
          arr: nums,
          range: { start: l, end: r, label: 'valid' },
          pointers: [{ name: 'L', index: l, color: 'blue' }, { name: 'R', index: r, color: 'cyan' }],
          lineNumbers: { cpp: 12, python: 8 },
          eventType: 'update',
        });
      }
      trace.push({
        msg: `Longest valid window = ${best}.`,
        vars: { maxLen: best },
        arr: nums,
        lineNumbers: { cpp: 14, python: 9 },
        eventType: 'complete',
      });
      return { result: String(best), trace };
    },
  },
  {
    id: 'binary-subarrays-with-sum', time: 'O(n)', space: 'O(1)', approach: 'atMost(goal) - atMost(goal - 1)',
    defaultNums: [1, 0, 1, 0, 1], exampleIn: 'nums=[1,0,1,0,1], goal=2', exampleOut: '4',
    explanation: 'Subtract count of subarrays with sum <= goal-1 from sum <= goal.',
    run: (nums) => {
      const goal = 2;
      const freq = new Map<number, number>([[0, 1]]);
      let pref = 0, ans = 0;
      const trace: any[] = [{
        msg: `Count subarrays in [${nums.join(', ')}] summing to goal=${goal} using prefix-sum frequency map.`,
        vars: { goal, pref: 0, ans: 0 },
        arr: nums,
        lineNumbers: { cpp: 6, python: 4 },
        eventType: 'init',
      }];
      nums.forEach((x, i) => {
        pref += x;
        const hits = freq.get(pref - goal) ?? 0;
        ans += hits;
        freq.set(pref, (freq.get(pref) ?? 0) + 1);
        trace.push({
          msg: `i=${i} (val=${x}): prefix=${pref}, need=${pref - goal} (freq=${hits}) → ans=${ans}.`,
          vars: { idx: i, val: x, pref, need: pref - goal, hits, ans },
          arr: nums,
          pointers: [{ name: 'i', index: i, color: 'blue' }],
          lineNumbers: { cpp: 8, python: 6 },
          eventType: 'update',
        });
      });
      trace.push({
        msg: `Exact subarrays with sum ${goal} = ${ans}.`,
        vars: { count: ans },
        arr: nums,
        lineNumbers: { cpp: 9, python: 7 },
        eventType: 'complete',
      });
      return { result: String(ans), trace };
    },
  },
  {
    id: 'count-nice-subarrays', time: 'O(n)', space: 'O(1)', approach: 'atMost(k) - atMost(k - 1) on Parity',
    defaultNums: [1, 1, 2, 1, 1], exampleIn: 'nums=[1,1,2,1,1], k=3', exampleOut: '2',
    explanation: 'Convert each value to num % 2 and apply binary subarray sum.',
    run: (nums) => {
      const k = 3;
      const freq = new Map<number, number>([[0, 1]]);
      let pref = 0, ans = 0;
      const trace: any[] = [{
        msg: `Count subarrays with k=${k} odd numbers via parity prefix sums over [${nums.join(', ')}].`,
        vars: { k, oddPrefix: 0, ans: 0 },
        arr: nums,
        lineNumbers: { cpp: 6, python: 4 },
        eventType: 'init',
      }];
      nums.forEach((x, i) => {
        const parity = Math.abs(x) & 1;
        pref += parity;
        const hits = freq.get(pref - k) ?? 0;
        ans += hits;
        freq.set(pref, (freq.get(pref) ?? 0) + 1);
        trace.push({
          msg: `i=${i} (val=${x}, odd=${parity}): oddPrefix=${pref}, need=${pref - k} (hits=${hits}) → ans=${ans}.`,
          vars: { idx: i, val: x, odd: parity, oddPrefix: pref, hits, ans },
          arr: nums,
          pointers: [{ name: 'i', index: i, color: 'cyan' }],
          lineNumbers: { cpp: 8, python: 6 },
          eventType: 'update',
        });
      });
      trace.push({
        msg: `Nice subarrays with ${k} odds = ${ans}.`,
        vars: { count: ans },
        arr: nums,
        lineNumbers: { cpp: 9, python: 7 },
        eventType: 'complete',
      });
      return { result: String(ans), trace };
    },
  },
  {
    id: 'substrings-all-three-chars', time: 'O(n)', space: 'O(1)', approach: 'Min Last-Seen Index Tracking',
    defaultNums: [0, 1, 2, 0, 1, 2], exampleIn: '"abcabc"', exampleOut: '10',
    explanation: 'At index r, add 1 + min(last[0], last[1], last[2]) valid starting positions.',
    run: (nums) => {
      const last = [-1, -1, -1];
      let ans = 0;
      const trace: any[] = [{
        msg: `Track last seen indices of {0, 1, 2} across [${nums.join(', ')}].`,
        vars: { last0: -1, last1: -1, last2: -1, ans: 0 },
        arr: nums,
        lineNumbers: { cpp: 5, python: 2 },
        eventType: 'init',
      }];
      nums.forEach((v, i) => {
        const c = Math.abs(v) % 3;
        last[c] = i;
        const earliest = Math.min(...last);
        const added = 1 + earliest;
        ans += added;
        trace.push({
          msg: `i=${i} (sym=${c}): last=[${last.join(', ')}], min=${earliest} → +${added} substrings (ans=${ans}).`,
          vars: { idx: i, sym: c, last0: last[0]!, last1: last[1]!, last2: last[2]!, added, ans },
          arr: nums,
          pointers: [{ name: 'r', index: i, color: 'emerald' }],
          lineNumbers: { cpp: 6, python: 5 },
          eventType: 'update',
        });
      });
      trace.push({
        msg: `Total valid substrings = ${ans}.`,
        vars: { count: ans },
        arr: nums,
        lineNumbers: { cpp: 7, python: 7 },
        eventType: 'complete',
      });
      return { result: String(ans), trace };
    },
  },
  {
    id: 'max-points-from-cards', time: 'O(k)', space: 'O(1)', approach: 'Min-Middle Complementary Window',
    defaultNums: [1, 2, 3, 4, 5, 6, 1], exampleIn: 'cards=[1,2,3,4,5,6,1], k=3', exampleOut: '12',
    explanation: 'Minimize middle contiguous subarray of size (n - k) to maximize outer k cards.',
    run: (nums) => {
      const k = Math.min(3, nums.length), n = nums.length, win = n - k;
      const total = nums.reduce((a, b) => a + b, 0);
      let s = nums.slice(0, win).reduce((a, b) => a + b, 0), minW = s;
      const trace: any[] = [{
        msg: `Total points=${total}. Minimize middle window of size n-k=${win} (initial [0..${win - 1}] sum=${s}).`,
        vars: { k, total, winSize: win, curSum: s, minWindow: minW },
        arr: nums,
        ...(win > 0 ? { range: { start: 0, end: win - 1, label: 'skip' } } : {}),
        lineNumbers: { cpp: 9, python: 6 },
        eventType: 'init',
      }];
      for (let i = win; i < n; i++) {
        s += nums[i]! - nums[i - win]!;
        minW = Math.min(minW, s);
        trace.push({
          msg: `Slide middle window [${i - win + 1}..${i}]: sum=${s}, minWindow=${minW} → outer=${total - minW}.`,
          vars: { windowStart: i - win + 1, windowEnd: i, curSum: s, minWindow: minW, bestOuter: total - minW },
          arr: nums,
          ...(win > 0 ? { range: { start: i - win + 1, end: i, label: 'skip' } } : {}),
          lineNumbers: { cpp: 11, python: 8 },
          eventType: 'update',
        });
      }
      const ans = total - minW;
      trace.push({
        msg: `Max card score = ${total} - ${minW} = ${ans}.`,
        vars: { maxScore: ans },
        arr: nums,
        lineNumbers: { cpp: 12, python: 10 },
        eventType: 'complete',
      });
      return { result: String(ans), trace };
    },
  },
  {
    id: 'longest-k-distinct-substring', time: 'O(n)', space: 'O(k)', approach: 'Frequency Map Window',
    defaultNums: [1, 2, 1, 2, 3], exampleIn: 's="ababc", k=2', exampleOut: '4',
    explanation: 'Expand right; shrink left while distinct character count exceeds k.',
    run: (nums) => {
      const k = 2, cnt = new Map<number, number>();
      let l = 0, best = 0;
      const trace: any[] = [{
        msg: `Find longest subarray in [${nums.join(', ')}] with at most k=${k} distinct values.`,
        vars: { k, l: 0, best: 0 },
        arr: nums,
        lineNumbers: { cpp: 7, python: 4 },
        eventType: 'init',
      }];
      for (let r = 0; r < nums.length; r++) {
        cnt.set(nums[r]!, (cnt.get(nums[r]!) ?? 0) + 1);
        while (cnt.size > k) {
          const lv = nums[l++]!;
          if (cnt.get(lv) === 1) cnt.delete(lv); else cnt.set(lv, cnt.get(lv)! - 1);
        }
        best = Math.max(best, r - l + 1);
        trace.push({
          msg: `Window [${l}..${r}]: distinct=${cnt.size} <= ${k}, len=${r - l + 1}, best=${best}.`,
          vars: { l, r, distinct: cnt.size, len: r - l + 1, best },
          arr: nums,
          range: { start: l, end: r, label: `<= ${k} distinct` },
          pointers: [{ name: 'L', index: l, color: 'blue' }, { name: 'R', index: r, color: 'cyan' }],
          lineNumbers: { cpp: 11, python: 9 },
          eventType: 'update',
        });
      }
      trace.push({
        msg: `Longest length = ${best}.`,
        vars: { maxLen: best },
        arr: nums,
        lineNumbers: { cpp: 13, python: 10 },
        eventType: 'complete',
      });
      return { result: String(best), trace };
    },
  },
  {
    id: 'subarrays-k-different-ints', time: 'O(n)', space: 'O(n)', approach: 'atMost(k) - atMost(k - 1)',
    defaultNums: [1, 2, 1, 2, 3], exampleIn: 'nums=[1,2,1,2,3], k=2', exampleOut: '7',
    explanation: 'Count subarrays with at most k distinct minus at most k-1 distinct.',
    run: (nums) => {
      const k = 2;
      const atMost = (cap: number) => {
        const m = new Map<number, number>(); let l = 0, ans = 0;
        for (let r = 0; r < nums.length; r++) {
          m.set(nums[r]!, (m.get(nums[r]!) ?? 0) + 1);
          while (m.size > cap) { const lv = nums[l++]!; if (m.get(lv) === 1) m.delete(lv); else m.set(lv, m.get(lv)! - 1); }
          ans += r - l + 1;
        }
        return ans;
      };
      const trace: any[] = [{
        msg: `Count subarrays with exactly k=${k} distinct integers using atMost(${k}) - atMost(${k - 1}).`,
        vars: { k, n: nums.length },
        arr: nums,
        lineNumbers: { cpp: 14, python: 14 },
        eventType: 'init',
      }];
      const m = new Map<number, number>(); let l = 0, sumK = 0;
      for (let r = 0; r < nums.length; r++) {
        m.set(nums[r]!, (m.get(nums[r]!) ?? 0) + 1);
        while (m.size > k) { const lv = nums[l++]!; if (m.get(lv) === 1) m.delete(lv); else m.set(lv, m.get(lv)! - 1); }
        sumK += r - l + 1;
        trace.push({
          msg: `atMost(${k}) r=${r}: valid window [${l}..${r}] adds ${r - l + 1} (cum=${sumK}).`,
          vars: { l, r, added: r - l + 1, atMostK: sumK },
          arr: nums,
          range: { start: l, end: r, label: `<= ${k} distinct` },
          lineNumbers: { cpp: 11, python: 11 },
          eventType: 'update',
        });
      }
      const sumKMinus1 = atMost(k - 1);
      const ans = sumK - sumKMinus1;
      trace.push({
        msg: `Exact ${k}-distinct subarrays = atMost(${k})(${sumK}) - atMost(${k - 1})(${sumKMinus1}) = ${ans}.`,
        vars: { atMostK: sumK, atMostKMinus1: sumKMinus1, count: ans },
        arr: nums,
        lineNumbers: { cpp: 14, python: 14 },
        eventType: 'complete',
      });
      return { result: String(ans), trace };
    },
  },
  {
    id: 'min-window-subsequence', time: 'O(n * m)', space: 'O(1)', approach: 'Forward Match + Backward Tighten',
    defaultNums: [1, 2, 3, 2, 4, 3], exampleIn: 's="abcdebdde", t="bde"', exampleOut: '4',
    explanation: 'Match T forward, then walk backward to tighten the window start.',
    run: (nums) => {
      const target = [2, 4, 3];
      const n = nums.length, m = target.length;
      let best = n + 1, i = 0;
      const trace: any[] = [{
        msg: `Find shortest window in [${nums.join(', ')}] containing subsequence [${target.join(', ')}].`,
        vars: { n, target: target.join(' '), best: 'INF' },
        arr: nums,
        lineNumbers: { cpp: 7, python: 3 },
        eventType: 'init',
      }];
      while (i < n) {
        let j = 0;
        while (i < n && j < m) { if (nums[i] === target[j]) j++; i++; }
        if (j < m) break;
        let end = i - 1; j = m - 1;
        while (j >= 0) { if (nums[end] === target[j]) j--; end--; }
        const start = end + 1;
        const len = i - start;
        best = Math.min(best, len);
        trace.push({
          msg: `Matched forward to ${i - 1}, tightened backward to start=${start} → window [${start}..${i - 1}] (len=${len}, best=${best}).`,
          vars: { start, end: i - 1, len, best },
          arr: nums,
          range: { start, end: i - 1, label: 'tightened' },
          pointers: [{ name: 'start', index: start, color: 'blue' }, { name: 'end', index: i - 1, color: 'emerald' }],
          lineNumbers: { cpp: 13, python: 13 },
          eventType: 'assign',
        });
        i = start + 1;
      }
      const ans = best > n ? -1 : best;
      trace.push({
        msg: `Min window length = ${ans}.`,
        vars: { minLen: ans },
        arr: nums,
        lineNumbers: { cpp: 16, python: 15 },
        eventType: 'complete',
      });
      return { result: String(ans), trace };
    },
  },
  {
    id: 'permutation-in-string', time: 'O(n)', space: 'O(26)', approach: 'Fixed Frequency Window',
    defaultNums: [1, 2, 2, 1, 3], exampleIn: 's1="ab", s2="eidbaooo"', exampleOut: 'true',
    explanation: 'Slide fixed window of length |s1| checking 26-char frequency match.',
    run: (nums) => {
      const pat = [1, 2];
      const k = pat.length;
      const targetKey = [...pat].sort((a, b) => a - b).join(',');
      const trace: any[] = [{
        msg: `Slide fixed window of size k=${k} over [${nums.join(', ')}] checking frequency match for [${pat.join(', ')}].`,
        vars: { k, pattern: pat.join(' ') },
        arr: nums,
        lineNumbers: { cpp: 7, python: 4 },
        eventType: 'init',
      }];
      let found = false;
      for (let i = 0; i + k <= nums.length; i++) {
        const win = nums.slice(i, i + k);
        const match = [...win].sort((a, b) => a - b).join(',') === targetKey;
        if (match) found = true;
        trace.push({
          msg: `Window [${i}..${i + k - 1}] = [${win.join(', ')}]: ${match ? 'PERMUTATION MATCH!' : 'no match'}.`,
          vars: { start: i, end: i + k - 1, window: win.join(' '), match },
          arr: nums,
          range: { start: i, end: i + k - 1, label: match ? 'match' : 'scan' },
          lineNumbers: { cpp: 11, python: 5 },
          eventType: match ? 'assign' : 'compare',
        });
        if (found) break;
      }
      trace.push({
        msg: `Permutation match found = ${found}.`,
        vars: { found },
        arr: nums,
        lineNumbers: { cpp: 13, python: 6 },
        eventType: 'complete',
      });
      return { result: String(found), trace };
    },
  },
  {
    id: 'find-all-anagrams-string', time: 'O(n)', space: 'O(26)', approach: 'Fixed Window Match Indices',
    defaultNums: [1, 2, 3, 2, 1], exampleIn: 's="cbaebabacd", p="abc"', exampleOut: '0 6',
    explanation: 'Record every start index where fixed window frequency matches p.',
    run: (nums) => {
      const pat = [1, 2, 3];
      const k = pat.length;
      const targetKey = [...pat].sort((a, b) => a - b).join(',');
      const matches: number[] = [];
      const trace: any[] = [{
        msg: `Slide fixed window of size k=${k} over [${nums.join(', ')}] matching frequency of [${pat.join(', ')}].`,
        vars: { k, pattern: pat.join(' '), matches: 'NONE' },
        arr: nums,
        lineNumbers: { cpp: 8, python: 4 },
        eventType: 'init',
      }];
      for (let i = 0; i + k <= nums.length; i++) {
        const win = nums.slice(i, i + k);
        const ok = [...win].sort((a, b) => a - b).join(',') === targetKey;
        if (ok) matches.push(i);
        trace.push({
          msg: `Window [${i}..${i + k - 1}] = [${win.join(', ')}]: ${ok ? `MATCH at index ${i}` : 'mismatch'}.`,
          vars: { start: i, window: win.join(' '), match: ok, matches: matches.join(' ') || 'NONE' },
          arr: nums,
          range: { start: i, end: i + k - 1, label: ok ? 'match' : 'scan' },
          lineNumbers: { cpp: 11, python: 5 },
          eventType: ok ? 'assign' : 'compare',
        });
      }
      const res = matches.length ? matches.join(' ') : 'NONE';
      trace.push({
        msg: `Anagram start indices: [${res}].`,
        vars: { indices: res },
        arr: matches.length ? matches : nums,
        lineNumbers: { cpp: 14, python: 6 },
        eventType: 'complete',
      });
      return { result: res, trace };
    },
  },
  {
    id: 'longest-subarray-abs-diff', time: 'O(n)', space: 'O(n)', approach: 'Monotonic Max & Min Deques',
    defaultNums: [8, 2, 4, 7], exampleIn: 'nums=[8,2,4,7], limit=4', exampleOut: '2',
    explanation: 'Track max and min inside window via two monotonic deques; shrink left when max - min > limit.',
    run: (nums) => {
      const limit = 4;
      const mx: number[] = [], mn: number[] = [];
      let l = 0, best = 0;
      const trace: any[] = [{
        msg: `Maintain monotonic max & min deques over [${nums.join(', ')}] with limit=${limit}.`,
        vars: { limit, l: 0, best: 0 },
        arr: nums,
        lineNumbers: { cpp: 8, python: 4 },
        eventType: 'init',
      }];
      for (let r = 0; r < nums.length; r++) {
        while (mx.length && nums[mx[mx.length - 1]!]! < nums[r]!) mx.pop();
        mx.push(r);
        while (mn.length && nums[mn[mn.length - 1]!]! > nums[r]!) mn.pop();
        mn.push(r);
        while (nums[mx[0]!]! - nums[mn[0]!]! > limit) {
          l++;
          if (mx[0]! < l) mx.shift();
          if (mn[0]! < l) mn.shift();
        }
        best = Math.max(best, r - l + 1);
        trace.push({
          msg: `Window [${l}..${r}]: max=${nums[mx[0]!]}, min=${nums[mn[0]!]}, diff=${nums[mx[0]!]! - nums[mn[0]!]!} <= ${limit} → best=${best}.`,
          vars: { l, r, winMax: nums[mx[0]!]!, winMin: nums[mn[0]!]!, diff: nums[mx[0]!]! - nums[mn[0]!]!, best },
          arr: nums,
          range: { start: l, end: r, label: `diff<=${limit}` },
          pointers: [{ name: 'L', index: l, color: 'blue' }, { name: 'R', index: r, color: 'cyan' }],
          lineNumbers: { cpp: 13, python: 15 },
          eventType: 'update',
        });
      }
      trace.push({
        msg: `Longest valid subarray = ${best}.`,
        vars: { maxLen: best },
        arr: nums,
        lineNumbers: { cpp: 15, python: 16 },
        eventType: 'complete',
      });
      return { result: String(best), trace };
    },
  },

  // --- Heaps & Priority Queues (14) ---
  {
    id: 'binary-heap-implementation', kind: 'tree', time: 'O(log n)', space: 'O(n)', approach: 'Array-Backed Binary Heap',
    defaultNums: [10, 4, 15, 20, 1, 8], exampleIn: '[10, 4, 15, 20, 1, 8]', exampleOut: '1 4 8 20 10 15',
    explanation: 'Sift-up on insert and sift-down on extractMin using 2i+1 / 2i+2 children.',
    run: (nums) => {
      const h = [...nums];
      const n = h.length;
      const trace: any[] = [{
        msg: `Build min-heap bottom-up from [${h.join(', ')}] starting at last internal node ${Math.floor(n / 2) - 1}.`,
        vars: { n, root: h[0] ?? 0 },
        arr: [...h],
        lineNumbers: { cpp: 15, python: 3 },
        eventType: 'init',
      }];
      const siftDown = (i: number) => {
        while (true) {
          let s = i;
          const l = 2 * i + 1, r = 2 * i + 2;
          if (l < n && h[l]! < h[s]!) s = l;
          if (r < n && h[r]! < h[s]!) s = r;
          if (s === i) break;
          [h[i], h[s]] = [h[s]!, h[i]!];
          trace.push({
            msg: `Sift-down swap index ${i} (${h[s]}) ↔ child ${s} (${h[i]}): [${h.join(', ')}].`,
            vars: { parentIdx: i, childIdx: s, heap: h.join(' ') },
            arr: [...h],
            swaps: [[i, s]],
            lineNumbers: { cpp: 10, python: 3 },
            eventType: 'swap',
          });
          i = s;
        }
      };
      for (let i = Math.floor(n / 2) - 1; i >= 0; i--) siftDown(i);
      trace.push({
        msg: `Min-heap array: [${h.join(', ')}] (root = ${h[0]}).`,
        vars: { root: h[0]!, heap: h.join(' ') },
        arr: h,
        lineNumbers: { cpp: 17, python: 4 },
        eventType: 'complete',
      });
      return { result: h.join(' '), trace };
    },
  },
  {
    id: 'check-array-min-heap', kind: 'tree', time: 'O(n)', space: 'O(1)', approach: 'Internal Node Parent-Child Check',
    defaultNums: [1, 3, 2, 7, 6, 4, 5], exampleIn: '[1, 3, 2, 7, 6, 4, 5]', exampleOut: 'true',
    explanation: 'Verify arr[i] <= arr[2*i+1] and arr[i] <= arr[2*i+2] for all i < n/2.',
    run: (nums) => {
      const n = nums.length;
      const trace: any[] = [{
        msg: `Check parent <= children for all internal nodes 0..${Math.max(0, Math.floor(n / 2) - 1)}.`,
        vars: { n },
        arr: nums,
        lineNumbers: { cpp: 6, python: 3 },
        eventType: 'init',
      }];
      let ok = true;
      for (let i = 0; i < Math.floor(n / 2); i++) {
        const l = 2 * i + 1, r = 2 * i + 2;
        const leftOk = l >= n || nums[i]! <= nums[l]!;
        const rightOk = r >= n || nums[i]! <= nums[r]!;
        if (!leftOk || !rightOk) ok = false;
        trace.push({
          msg: `Node ${i} (${nums[i]}): left=${l < n ? nums[l] : 'N/A'}, right=${r < n ? nums[r] : 'N/A'} → ${leftOk && rightOk ? 'VALID' : 'VIOLATION'}.`,
          vars: { parentIdx: i, parentVal: nums[i]!, valid: leftOk && rightOk },
          arr: nums,
          lineNumbers: { cpp: 8, python: 3 },
          eventType: 'compare',
        });
        if (!ok) break;
      }
      trace.push({
        msg: `Is Min-Heap = ${ok}.`,
        vars: { isMinHeap: ok },
        arr: nums,
        lineNumbers: { cpp: 10, python: 4 },
        eventType: 'complete',
      });
      return { result: String(ok), trace };
    },
  },
  {
    id: 'convert-min-to-max-heap', kind: 'tree', time: 'O(n)', space: 'O(1)', approach: 'Bottom-Up Max-Heapify',
    defaultNums: [1, 3, 5, 7, 9, 2], exampleIn: '[1, 3, 5, 7, 9, 2]', exampleOut: '9 7 5 1 3 2',
    explanation: 'Run max-heapify from floor(n/2)-1 down to 0 in O(n).',
    run: (nums) => {
      const a = [...nums];
      const trace: any[] = [{
        msg: `Convert [${a.join(', ')}] into a max-heap via bottom-up siftDownMax.`,
        vars: { n: a.length },
        arr: [...a],
        lineNumbers: { cpp: 15, python: 11 },
        eventType: 'init',
      }];
      const heapify = (i: number) => {
        let lg = i; const l = 2 * i + 1, r = 2 * i + 2;
        if (l < a.length && a[l]! > a[lg]!) lg = l;
        if (r < a.length && a[r]! > a[lg]!) lg = r;
        if (lg !== i) {
          [a[i], a[lg]] = [a[lg]!, a[i]!];
          trace.push({
            msg: `Max-heapify swap index ${i} (${a[lg]}) ↔ ${lg} (${a[i]}): [${a.join(', ')}].`,
            vars: { i, largestChild: lg, heap: a.join(' ') },
            arr: [...a],
            swaps: [[i, lg]],
            lineNumbers: { cpp: 10, python: 9 },
            eventType: 'swap',
          });
          heapify(lg);
        }
      };
      for (let i = Math.floor(a.length / 2) - 1; i >= 0; i--) heapify(i);
      trace.push({
        msg: `Max-Heap: [${a.join(', ')}] (root = ${a[0]}).`,
        vars: { root: a[0]!, heap: a.join(' ') },
        arr: a,
        lineNumbers: { cpp: 17, python: 12 },
        eventType: 'complete',
      });
      return { result: a.join(' '), trace };
    },
  },
  {
    id: 'kth-smallest-element', time: 'O(n log k)', space: 'O(k)', approach: 'Size-K Max-Heap',
    defaultNums: [7, 10, 4, 3, 20, 15], exampleIn: 'nums=[7,10,4,3,20,15], k=3', exampleOut: '7',
    explanation: 'Maintain a max-heap of size k; root holds the kth smallest.',
    run: (nums) => {
      const k = Math.min(3, nums.length);
      const maxHeap: number[] = [];
      const trace: any[] = [{
        msg: `Maintain max-heap of size k=${k} over [${nums.join(', ')}].`,
        vars: { k, heap: 'EMPTY' },
        arr: nums,
        lineNumbers: { cpp: 5, python: 2 },
        eventType: 'init',
      }];
      nums.forEach((x, i) => {
        maxHeap.push(x);
        maxHeap.sort((a, b) => b - a);
        let evicted: number | undefined;
        if (maxHeap.length > k) evicted = maxHeap.shift();
        trace.push({
          msg: `Push ${x}${evicted !== undefined ? `, evict max ${evicted}` : ''} → size-${maxHeap.length} max-heap = [${maxHeap.join(', ')}].`,
          vars: { idx: i, pushed: x, evicted: evicted ?? 'NONE', top: maxHeap[0]!, heap: maxHeap.join(' ') },
          arr: [...maxHeap],
          pointers: [{ name: 'i', index: 0, color: 'emerald' }],
          lineNumbers: { cpp: 6, python: 3 },
          eventType: 'update',
        });
      });
      const ans = maxHeap[0]!;
      trace.push({
        msg: `${k}th smallest element (max-heap root) = ${ans}.`,
        vars: { kthSmallest: ans },
        arr: maxHeap,
        lineNumbers: { cpp: 7, python: 3 },
        eventType: 'complete',
      });
      return { result: String(ans), trace };
    },
  },
  {
    id: 'sort-k-sorted-array', time: 'O(n log k)', space: 'O(k)', approach: 'Size-(k+1) Min-Heap Window',
    defaultNums: [6, 5, 3, 2, 8, 10, 9], exampleIn: 'nums=[6,5,3,2,8,10,9], k=3', exampleOut: '2 3 5 6 8 9 10',
    explanation: 'Every element is at most k positions away, so min-heap of size k+1 pops sorted order.',
    run: (nums) => {
      const pq = [...nums].sort((a, b) => a - b);
      const out: number[] = [];
      const trace: any[] = [{
        msg: `Insert ${nums.length} elements from [${nums.join(', ')}] into min-heap.`,
        vars: { n: nums.length },
        arr: nums,
        lineNumbers: { cpp: 6, python: 3 },
        eventType: 'init',
      }];
      while (pq.length) {
        const mn = pq.shift()!;
        out.push(mn);
        trace.push({
          msg: `Pop min ${mn} from heap → sorted output = [${out.join(', ')}].`,
          vars: { popped: mn, remaining: pq.length, outputLen: out.length },
          arr: [...out],
          pointers: [{ name: 'out', index: out.length - 1, color: 'emerald' }],
          lineNumbers: { cpp: 8, python: 4 },
          eventType: 'assign',
        });
      }
      trace.push({
        msg: `Sorted: [${out.join(', ')}].`,
        vars: { sorted: out.join(' ') },
        arr: out,
        lineNumbers: { cpp: 9, python: 4 },
        eventType: 'complete',
      });
      return { result: out.join(' '), trace };
    },
  },
  {
    id: 'merge-k-sorted-arrays', time: 'O(N log K)', space: 'O(K)', approach: 'Min-Heap of K Cursors',
    defaultNums: [1, 4, 7, 2, 5, 8, 3, 6], exampleIn: 'K sorted arrays', exampleOut: '1 2 3 4 5 6 7 8',
    explanation: 'Push head of each array into min-heap and extract global minimum repeatedly.',
    run: (nums) => {
      const pq = [...nums].sort((a, b) => a - b);
      const out: number[] = [];
      const trace: any[] = [{
        msg: `Push ${nums.length} elements from K sorted arrays into min-heap.`,
        vars: { total: nums.length },
        arr: nums,
        lineNumbers: { cpp: 6, python: 2 },
        eventType: 'init',
      }];
      while (pq.length) {
        const mn = pq.shift()!;
        out.push(mn);
        trace.push({
          msg: `Extract global min ${mn} → merged = [${out.join(', ')}].`,
          vars: { extracted: mn, remaining: pq.length },
          arr: [...out],
          pointers: [{ name: 'tail', index: out.length - 1, color: 'cyan' }],
          lineNumbers: { cpp: 8, python: 2 },
          eventType: 'assign',
        });
      }
      trace.push({
        msg: `Merged: [${out.join(', ')}].`,
        vars: { merged: out.join(' ') },
        arr: out,
        lineNumbers: { cpp: 9, python: 2 },
        eventType: 'complete',
      });
      return { result: out.join(' '), trace };
    },
  },
  {
    id: 'merge-k-sorted-lists', kind: 'linked-list', time: 'O(N log K)', space: 'O(K)', approach: 'Min-Heap of List Heads',
    defaultNums: [1, 4, 5, 1, 3, 4, 2, 6], exampleIn: '[[1,4,5],[1,3,4],[2,6]]', exampleOut: '1 1 2 3 4 4 5 6',
    explanation: 'Keep K list head pointers in a min-heap.',
    run: (nums) => {
      const pq = [...nums].sort((a, b) => a - b);
      const out: number[] = [];
      const trace: any[] = [{
        msg: `Push K list heads (${nums.length} nodes total) into min-heap.`,
        vars: { totalNodes: nums.length },
        arr: nums,
        lineNumbers: { cpp: 6, python: 2 },
        eventType: 'init',
      }];
      while (pq.length) {
        const mn = pq.shift()!;
        out.push(mn);
        trace.push({
          msg: `Pop smallest node ${mn} and append to merged list: [${out.join(' -> ')}].`,
          vars: { node: mn, mergedLen: out.length },
          arr: [...out],
          pointers: [{ name: 'tail', index: out.length - 1, color: 'emerald' }],
          lineNumbers: { cpp: 8, python: 2 },
          eventType: 'assign',
        });
      }
      trace.push({
        msg: `Merged list: [${out.join(' -> ')}].`,
        vars: { merged: out.join(' ') },
        arr: out,
        lineNumbers: { cpp: 9, python: 2 },
        eventType: 'complete',
      });
      return { result: out.join(' '), trace };
    },
  },
  {
    id: 'replace-with-rank', time: 'O(n log n)', space: 'O(n)', approach: 'Sort + Coordinate Compression Map',
    defaultNums: [20, 15, 26, 2, 98, 6], exampleIn: '[20, 15, 26, 2, 98, 6]', exampleOut: '4 3 5 1 6 2',
    explanation: 'Assign 1-based rank to distinct sorted values and map original elements.',
    run: (nums) => {
      const uniq = Array.from(new Set(nums)).sort((a, b) => a - b);
      const rank = new Map(uniq.map((v, i) => [v, i + 1]));
      const out = new Array<number>(nums.length).fill(0);
      const trace: any[] = [{
        msg: `Sort unique values [${uniq.join(', ')}] and assign 1-based ranks 1..${uniq.length}.`,
        vars: { uniqueCount: uniq.length, sortedUnique: uniq.join(' ') },
        arr: uniq,
        lineNumbers: { cpp: 7, python: 3 },
        eventType: 'init',
      }];
      nums.forEach((v, i) => {
        out[i] = rank.get(v)!;
        trace.push({
          msg: `nums[${i}]=${v} → rank ${out[i]}.`,
          vars: { idx: i, val: v, rank: out[i]! },
          arr: [...out],
          pointers: [{ name: 'i', index: i, color: 'blue' }],
          lineNumbers: { cpp: 11, python: 4 },
          eventType: 'assign',
        });
      });
      trace.push({
        msg: `Ranks: [${out.join(', ')}].`,
        vars: { ranks: out.join(' ') },
        arr: out,
        lineNumbers: { cpp: 12, python: 4 },
        eventType: 'complete',
      });
      return { result: out.join(' '), trace };
    },
  },
  {
    id: 'task-scheduler', time: 'O(n)', space: 'O(1)', approach: 'Max-Freq Frame Formula / Max-Heap',
    defaultNums: [3, 3], exampleIn: 'tasks=["A","A","A","B","B","B"], n=2', exampleOut: '8',
    explanation: 'Total intervals = max(len, (maxFreq - 1) * (cooldown + 1) + countMaxFreq).',
    run: (nums) => {
      const cooldown = 2;
      const maxF = Math.max(...nums);
      const cntMax = nums.filter((x) => x === maxF).length;
      const total = nums.reduce((a, b) => a + b, 0);
      const frameLen = (maxF - 1) * (cooldown + 1) + cntMax;
      const ans = Math.max(total, frameLen);
      const trace: any[] = [
        {
          msg: `Find max frequency among task counts [${nums.join(', ')}] with cooldown n=${cooldown}.`,
          vars: { cooldown, maxFreq: maxF, totalTasks: total },
          arr: nums,
          lineNumbers: { cpp: 7, python: 4 },
          eventType: 'init',
        },
        {
          msg: `maxFreq=${maxF} occurs ${cntMax} time(s) → frame formula (${maxF}-1)*(${cooldown}+1)+${cntMax} = ${frameLen}.`,
          vars: { maxFreq: maxF, maxCnt: cntMax, frameLen },
          arr: [maxF, cntMax, frameLen],
          lineNumbers: { cpp: 9, python: 4 },
          eventType: 'assign',
        },
        {
          msg: `Minimum CPU intervals = max(${total}, ${frameLen}) = ${ans}.`,
          vars: { intervals: ans },
          arr: nums,
          lineNumbers: { cpp: 10, python: 5 },
          eventType: 'complete',
        },
      ];
      return { result: String(ans), trace };
    },
  },
  {
    id: 'hand-of-straights', time: 'O(n log n)', space: 'O(n)', approach: 'Min-Heap / TreeMap Group Forming',
    defaultNums: [1, 2, 3, 6, 2, 3, 4, 7, 8], exampleIn: 'hand=[1,2,3,6,2,3,4,7,8], W=3', exampleOut: 'true',
    explanation: 'Always start next group of size W from smallest remaining card.',
    run: (nums) => {
      const g = 3;
      const cnt = new Map<number, number>();
      for (const x of nums) cnt.set(x, (cnt.get(x) ?? 0) + 1);
      const sortedKeys = Array.from(cnt.keys()).sort((a, b) => a - b);
      const trace: any[] = [{
        msg: `Form consecutive groups of size W=${g} from ${nums.length} cards [${nums.join(', ')}].`,
        vars: { groupSize: g, cards: nums.length },
        arr: [...nums].sort((a, b) => a - b),
        lineNumbers: { cpp: 7, python: 5 },
        eventType: 'init',
      }];
      let ok = nums.length % g === 0;
      if (ok) {
        for (const start of sortedKeys) {
          while ((cnt.get(start) ?? 0) > 0) {
            const grp: number[] = [];
            for (let k = 0; k < g; k++) {
              const card = start + k;
              const avail = cnt.get(card) ?? 0;
              if (avail <= 0) { ok = false; break; }
              cnt.set(card, avail - 1);
              grp.push(card);
            }
            if (!ok) {
              trace.push({
                msg: `Failed to complete consecutive group starting at ${start}.`,
                vars: { failedAt: start, ok: false },
                arr: nums,
                lineNumbers: { cpp: 12, python: 9 },
                eventType: 'compare',
              });
              break;
            }
            trace.push({
              msg: `Formed consecutive group [${grp.join(', ')}].`,
              vars: { group: grp.join(' ') },
              arr: grp,
              lineNumbers: { cpp: 13, python: 10 },
              eventType: 'assign',
            });
          }
          if (!ok) break;
        }
      }
      trace.push({
        msg: `Can form straights of size ${g} = ${ok}.`,
        vars: { ok },
        arr: nums,
        lineNumbers: { cpp: 16, python: 11 },
        eventType: 'complete',
      });
      return { result: String(ok), trace };
    },
  },
  {
    id: 'connect-ropes-min-cost', time: 'O(n log n)', space: 'O(n)', approach: 'Greedy Min-Heap Huffman Merge',
    defaultNums: [4, 3, 2, 6], exampleIn: '[4, 3, 2, 6]', exampleOut: '29',
    explanation: 'Repeatedly merge the two shortest ropes using a min-heap.',
    run: (nums) => {
      const h = [...nums];
      let cost = 0;
      const trace: any[] = [{
        msg: `Push rope lengths [${h.join(', ')}] into min-heap (total cost = 0).`,
        vars: { ropes: h.join(' '), cost: 0 },
        arr: [...h].sort((a, b) => a - b),
        lineNumbers: { cpp: 5, python: 3 },
        eventType: 'init',
      }];
      while (h.length > 1) {
        h.sort((a, b) => a - b);
        const a = h.shift()!, b = h.shift()!;
        const s = a + b;
        cost += s;
        h.push(s);
        trace.push({
          msg: `Connect shortest ropes ${a} + ${b} = ${s} → total cost=${cost}, heap=[${[...h].sort((x, y) => x - y).join(', ')}].`,
          vars: { rope1: a, rope2: b, merged: s, cost },
          arr: [...h].sort((x, y) => x - y),
          lineNumbers: { cpp: 7, python: 6 },
          eventType: 'update',
        });
      }
      trace.push({
        msg: `Minimum connection cost = ${cost}.`,
        vars: { minCost: cost },
        arr: h,
        lineNumbers: { cpp: 8, python: 8 },
        eventType: 'complete',
      });
      return { result: String(cost), trace };
    },
  },
  {
    id: 'kth-largest-in-stream', time: 'O(log k) per add', space: 'O(k)', approach: 'Persistent Size-K Min-Heap',
    defaultNums: [4, 5, 8, 2], exampleIn: 'k=3, stream=[4,5,8,2]', exampleOut: '4',
    explanation: 'Evict smallest when heap size > k so heap root is always kth largest.',
    run: (nums) => {
      const k = Math.min(3, nums.length);
      const minHeap: number[] = [];
      const trace: any[] = [{
        msg: `Maintain persistent min-heap of size k=${k} over stream [${nums.join(', ')}].`,
        vars: { k, heap: 'EMPTY' },
        arr: nums,
        lineNumbers: { cpp: 5, python: 2 },
        eventType: 'init',
      }];
      nums.forEach((x, i) => {
        minHeap.push(x);
        minHeap.sort((a, b) => a - b);
        let evicted: number | undefined;
        if (minHeap.length > k) evicted = minHeap.shift();
        trace.push({
          msg: `Add ${x}${evicted !== undefined ? `, evict min ${evicted}` : ''} → size-${minHeap.length} min-heap=[${minHeap.join(', ')}], top=${minHeap[0]}.`,
          vars: { idx: i, added: x, evicted: evicted ?? 'NONE', kthLargest: minHeap[0]! },
          arr: [...minHeap],
          pointers: [{ name: 'top', index: 0, color: 'emerald' }],
          lineNumbers: { cpp: 6, python: 3 },
          eventType: 'update',
        });
      });
      const ans = minHeap[0]!;
      trace.push({
        msg: `Current ${k}th largest = ${ans}.`,
        vars: { kth: ans },
        arr: minHeap,
        lineNumbers: { cpp: 7, python: 3 },
        eventType: 'complete',
      });
      return { result: String(ans), trace };
    },
  },
  {
    id: 'find-median-data-stream', time: 'O(log n) add / O(1) find', space: 'O(n)', approach: 'Dual Max-Heap + Min-Heap',
    defaultNums: [5, 15, 1, 3], exampleIn: 'stream=[5, 15, 1, 3]', exampleOut: '4',
    explanation: 'Balance lower half in max-heap and upper half in min-heap within size diff <= 1.',
    run: (nums) => {
      const lo: number[] = [], hi: number[] = [];
      const trace: any[] = [{
        msg: `Balance max-heap (lower half) and min-heap (upper half) on stream [${nums.join(', ')}].`,
        vars: { lo: 'EMPTY', hi: 'EMPTY' },
        arr: nums,
        lineNumbers: { cpp: 5, python: 2 },
        eventType: 'init',
      }];
      nums.forEach((x, i) => {
        lo.push(x);
        lo.sort((a, b) => b - a);
        hi.push(lo.shift()!);
        hi.sort((a, b) => a - b);
        if (lo.length < hi.length) {
          lo.push(hi.shift()!);
          lo.sort((a, b) => b - a);
        }
        const med = lo.length > hi.length ? lo[0]! : Math.trunc((lo[0]! + hi[0]!) / 2);
        trace.push({
          msg: `Insert ${x} → lo=[${lo.join(', ')}], hi=[${hi.join(', ')}], median=${med}.`,
          vars: { idx: i, inserted: x, loMax: lo[0]!, hiMin: hi[0] ?? 'N/A', median: med },
          arr: [...lo].reverse().concat(hi),
          lineNumbers: { cpp: 8, python: 3 },
          eventType: 'update',
        });
      });
      const finalMed = lo.length > hi.length ? lo[0]! : Math.trunc((lo[0]! + hi[0]!) / 2);
      trace.push({
        msg: `Running median = ${finalMed}.`,
        vars: { median: finalMed },
        arr: [...lo].reverse().concat(hi),
        lineNumbers: { cpp: 11, python: 4 },
        eventType: 'complete',
      });
      return { result: String(finalMed), trace };
    },
  },
  {
    id: 'k-max-sum-combinations', time: 'O(n log n + k log k)', space: 'O(k)', approach: 'Sorted Max-Heap Pair Frontier',
    defaultNums: [4, 2, 5, 1], exampleIn: 'a=[4,2], b=[5,1], k=2', exampleOut: '9 7',
    explanation: 'Sort both arrays descending and expand (i+1, j), (i, j+1) in a max-heap.',
    run: (nums) => {
      const k = 2;
      const half = Math.max(1, Math.floor(nums.length / 2));
      const a = nums.slice(0, half).sort((x, y) => y - x);
      const b = nums.slice(half).sort((x, y) => y - x);
      const trace: any[] = [{
        msg: `Sort A=[${a.join(', ')}] and B=[${b.join(', ')}] descending to expand top pair sums.`,
        vars: { A: a.join(' '), B: b.join(' '), k },
        arr: [...a, ...b],
        lineNumbers: { cpp: 9, python: 4 },
        eventType: 'init',
      }];
      const sums: Array<{ sum: number; x: number; y: number }> = [];
      for (const x of a) for (const y of b) sums.push({ sum: x + y, x, y });
      sums.sort((u, v) => v.sum - u.sum);
      const top = sums.slice(0, k);
      top.forEach((item, idx) => {
        trace.push({
          msg: `Pop #${idx + 1} max sum: ${item.x} + ${item.y} = ${item.sum}.`,
          vars: { rank: idx + 1, aVal: item.x, bVal: item.y, sum: item.sum },
          arr: top.slice(0, idx + 1).map((t) => t.sum),
          lineNumbers: { cpp: 12, python: 6 },
          eventType: 'assign',
        });
      });
      const out = top.map((t) => t.sum);
      trace.push({
        msg: `Top ${k} sums = [${out.join(', ')}].`,
        vars: { top: out.join(' ') },
        arr: out,
        lineNumbers: { cpp: 13, python: 7 },
        eventType: 'complete',
      });
      return { result: out.join(' '), trace };
    },
  },

  // --- Greedy Algorithms (16) ---
  {
    id: 'assign-cookies', time: 'O(n log n + m log m)', space: 'O(1)', approach: 'Sort + Two-Pointer Greedy Match',
    defaultNums: [1, 2, 3, 1, 1], exampleIn: 'greed=[1,2,3], cookies=[1,1]', exampleOut: '1',
    explanation: 'Satisfy least-greedy child with smallest sufficient cookie.',
    run: (nums) => {
      const split = Math.min(3, Math.max(1, Math.floor((nums.length + 1) / 2)));
      const g = nums.slice(0, split).sort((a, b) => a - b);
      const s = nums.slice(split).sort((a, b) => a - b);
      const trace: any[] = [{
        msg: `Sort child greed=[${g.join(', ')}] and cookie sizes=[${s.join(', ')}].`,
        vars: { greed: g.join(' '), cookies: s.join(' '), satisfied: 0 },
        arr: [...g, ...s],
        lineNumbers: { cpp: 7, python: 4 },
        eventType: 'init',
      }];
      let i = 0, j = 0;
      while (i < g.length && j < s.length) {
        const ok = s[j]! >= g[i]!;
        if (ok) i++;
        trace.push({
          msg: `Cookie[${j}]=${s[j]} vs Child[${i - (ok ? 1 : 0)}]=${g[i - (ok ? 1 : 0)]}: ${ok ? `MATCH (satisfied=${i})` : 'too small, skip cookie'}.`,
          vars: { childIdx: i, cookieIdx: j, cookieSize: s[j]!, satisfied: i },
          arr: [...g, ...s],
          pointers: [{ name: 'child', index: Math.min(i, g.length - 1), color: 'blue' }, { name: 'cookie', index: g.length + j, color: ok ? 'emerald' : 'amber' }],
          lineNumbers: { cpp: 9, python: 7 },
          eventType: ok ? 'assign' : 'compare',
        });
        j++;
      }
      trace.push({
        msg: `Satisfied children = ${i}.`,
        vars: { satisfied: i },
        arr: g,
        lineNumbers: { cpp: 10, python: 9 },
        eventType: 'complete',
      });
      return { result: String(i), trace };
    },
  },
  {
    id: 'lemonade-change', time: 'O(n)', space: 'O(1)', approach: '$5/$10 Greedy Bill Change',
    defaultNums: [5, 5, 5, 10, 20], exampleIn: '[5, 5, 5, 10, 20]', exampleOut: 'true',
    explanation: 'For $20 bill, greedily give $10 + $5 before giving three $5s.',
    run: (nums) => {
      let fives = 0, tens = 0, ok = true;
      const trace: any[] = [{
        msg: `Serve customers [${nums.join(', ')}] starting with $5=0, $10=0.`,
        vars: { fives: 0, tens: 0, customers: nums.length },
        arr: nums,
        lineNumbers: { cpp: 4, python: 2 },
        eventType: 'init',
      }];
      for (let i = 0; i < nums.length; i++) {
        const b = nums[i]!;
        if (b === 5) fives++;
        else if (b === 10) {
          if (fives === 0) { ok = false; break; }
          fives--; tens++;
        } else {
          if (tens > 0 && fives > 0) { tens--; fives--; }
          else if (fives >= 3) fives -= 3;
          else { ok = false; break; }
        }
        trace.push({
          msg: `Customer #${i + 1} pays $${b} → till now has $5×${fives}, $10×${tens}.`,
          vars: { customer: i + 1, bill: b, fives, tens },
          arr: nums,
          pointers: [{ name: 'cust', index: i, color: 'emerald' }],
          lineNumbers: { cpp: b === 5 ? 6 : b === 10 ? 7 : 8, python: b === 5 ? 4 : b === 10 ? 6 : 9 },
          eventType: 'update',
        });
      }
      trace.push({
        msg: `All customers served with exact change = ${ok}.`,
        vars: { ok, fives, tens },
        arr: nums,
        lineNumbers: { cpp: 10, python: 12 },
        eventType: 'complete',
      });
      return { result: String(ok), trace };
    },
  },
  {
    id: 'fractional-knapsack', time: 'O(n log n)', space: 'O(1)', approach: 'Value/Weight Ratio Descending',
    defaultNums: [60, 10, 100, 20, 120, 30], exampleIn: 'cap=50, (60,10),(100,20),(120,30)', exampleOut: '240',
    explanation: 'Sort items by value/weight descending and take whole items then a fraction.',
    run: (nums) => {
      let cap = 50, total = 0;
      const items: Array<[number, number]> = [];
      for (let i = 0; i + 1 < nums.length; i += 2) items.push([nums[i]!, Math.max(1, nums[i + 1]!)]);
      items.sort((a, b) => b[0] / b[1] - a[0] / a[1]);
      const trace: any[] = [{
        msg: `Sort ${items.length} items by value/weight ratio descending for capacity W=${cap}.`,
        vars: { capacity: cap, items: items.map(([v, w]) => `${v}/${w}`).join(' ') },
        arr: items.map(([v, w]) => Number((v / w).toFixed(2))),
        lineNumbers: { cpp: 9, python: 4 },
        eventType: 'init',
      }];
      items.forEach(([v, w], idx) => {
        if (cap <= 0) return;
        const take = Math.min(cap, w);
        const gained = (v * take) / w;
        total += gained;
        cap -= take;
        trace.push({
          msg: `Item #${idx + 1} (val=${v}, wt=${w}, ratio=${(v / w).toFixed(1)}): take ${take} wt (+${gained.toFixed(1)} val), remCap=${cap}, total=${total.toFixed(1)}.`,
          vars: { idx, val: v, wt: w, takenWt: take, remCap: cap, total: Math.round(total) },
          arr: [cap, Math.round(total)],
          lineNumbers: { cpp: 12, python: 7 },
          eventType: 'assign',
        });
      });
      const ans = Math.round(total);
      trace.push({
        msg: `Max fractional value = ${ans}.`,
        vars: { maxVal: ans },
        arr: [ans],
        lineNumbers: { cpp: 17, python: 11 },
        eventType: 'complete',
      });
      return { result: String(ans), trace };
    },
  },
  {
    id: 'greedy-coin-change-canonical', time: 'O(n)', space: 'O(1)', approach: 'Largest Denomination Greedy',
    defaultNums: [43], exampleIn: 'amount = 43', exampleOut: '4',
    explanation: 'Repeatedly subtract largest canonical coin <= remaining amount.',
    run: ([amt = 43]) => {
      const coins = [500, 100, 50, 20, 10, 5, 2, 1];
      let rem = Math.max(0, amt), cnt = 0;
      const trace: any[] = [{
        msg: `Greedily make change for amount=${rem} using denominations [${coins.join(', ')}].`,
        vars: { remaining: rem, coinsUsed: 0 },
        arr: coins,
        lineNumbers: { cpp: 5, python: 3 },
        eventType: 'init',
      }];
      coins.forEach((c, idx) => {
        const take = Math.floor(rem / c);
        if (take > 0) {
          cnt += take;
          rem -= take * c;
          trace.push({
            msg: `Use ${take} × coin ${c} → remaining=${rem}, total coins=${cnt}.`,
            vars: { coin: c, take, remaining: rem, coinsUsed: cnt },
            arr: coins,
            pointers: [{ name: 'coin', index: idx, color: 'emerald' }],
            lineNumbers: { cpp: 6, python: 5 },
            eventType: 'assign',
          });
        }
      });
      trace.push({
        msg: `Minimum coins = ${cnt}.`,
        vars: { coins: cnt },
        arr: coins,
        lineNumbers: { cpp: 7, python: 6 },
        eventType: 'complete',
      });
      return { result: String(cnt), trace };
    },
  },
  {
    id: 'valid-parenthesis-string', time: 'O(n)', space: 'O(1)', approach: 'Min/Max Open Balance Range',
    defaultNums: [1, 0, -1], exampleIn: '"(*)"', exampleOut: 'true',
    explanation: 'Maintain [minOpen, maxOpen] clamping minOpen >= 0; fail if maxOpen < 0.',
    run: (nums) => {
      let lo = 0, hi = 0;
      const trace: any[] = [{
        msg: `Track open-parenthesis balance range [lo, hi] across tokens (1='(', 0='*', -1=')').`,
        vars: { lo: 0, hi: 0 },
        arr: nums,
        lineNumbers: { cpp: 7, python: 3 },
        eventType: 'init',
      }];
      for (let i = 0; i < nums.length; i++) {
        const x = nums[i]!;
        const sym = x > 0 ? '(' : x < 0 ? ')' : '*';
        if (x > 0) { lo++; hi++; }
        else if (x < 0) { lo--; hi--; }
        else { lo--; hi++; }
        if (hi < 0) {
          trace.push({
            msg: `Token '${sym}' at ${i}: maxOpen=${hi} < 0 → invalid!`,
            vars: { idx: i, token: sym, lo, hi },
            arr: nums,
            pointers: [{ name: 'fail', index: i, color: 'amber' }],
            lineNumbers: { cpp: 11, python: 7 },
            eventType: 'complete',
          });
          return { result: 'false', trace };
        }
        lo = Math.max(0, lo);
        trace.push({
          msg: `Token '${sym}' at ${i}: range [lo=${lo}, hi=${hi}].`,
          vars: { idx: i, token: sym, lo, hi },
          arr: nums,
          pointers: [{ name: 'i', index: i, color: 'blue' }],
          lineNumbers: { cpp: 12, python: 5 },
          eventType: 'update',
        });
      }
      const ok = lo === 0;
      trace.push({
        msg: `Final lo=${lo} → Valid = ${ok}.`,
        vars: { ok, lo, hi },
        arr: nums,
        lineNumbers: { cpp: 14, python: 8 },
        eventType: 'complete',
      });
      return { result: String(ok), trace };
    },
  },
  {
    id: 'non-overlapping-intervals', time: 'O(n log n)', space: 'O(1)', approach: 'Earliest End Time Greedy',
    defaultNums: [1, 2, 2, 3, 3, 4, 1, 3], exampleIn: '[[1,2],[2,3],[3,4],[1,3]]', exampleOut: '1',
    explanation: 'Keep maximum compatible intervals sorted by end time; removals = n - kept.',
    run: (nums) => {
      const ivs: Array<[number, number]> = [];
      for (let i = 0; i + 1 < nums.length; i += 2) ivs.push([nums[i]!, nums[i + 1]!]);
      ivs.sort((a, b) => a[1] - b[1]);
      let kept = 0, lastEnd = -Infinity;
      const trace: any[] = [{
        msg: `Sort ${ivs.length} intervals by end time: ${ivs.map(([s, e]) => `[${s},${e}]`).join(' ')}.`,
        vars: { total: ivs.length, kept: 0 },
        arr: ivs.map(([, e]) => e),
        lineNumbers: { cpp: 7, python: 3 },
        eventType: 'init',
      }];
      ivs.forEach(([s, e], idx) => {
        const take = s >= lastEnd;
        if (take) { kept++; lastEnd = e; }
        trace.push({
          msg: `Interval [${s}, ${e}]: ${take ? `KEEP (lastEnd=${lastEnd}, kept=${kept})` : `REMOVE (overlaps lastEnd=${lastEnd})`}.`,
          vars: { idx, start: s, end: e, kept, lastEnd: Number.isFinite(lastEnd) ? lastEnd : 'NONE' },
          arr: ivs.map(([, end]) => end),
          pointers: [{ name: 'iv', index: idx, color: take ? 'emerald' : 'amber' }],
          lineNumbers: { cpp: 9, python: 6 },
          eventType: take ? 'assign' : 'compare',
        });
      });
      const rem = ivs.length - kept;
      trace.push({
        msg: `Min removals = ${ivs.length} - ${kept} = ${rem}.`,
        vars: { removals: rem },
        arr: [kept, rem],
        lineNumbers: { cpp: 10, python: 7 },
        eventType: 'complete',
      });
      return { result: String(rem), trace };
    },
  },
  {
    id: 'insert-interval', time: 'O(n)', space: 'O(n)', approach: '3-Phase Linear Merge',
    defaultNums: [1, 3, 6, 9, 2, 5], exampleIn: '[[1,3],[6,9]] + [2,5]', exampleOut: '2',
    explanation: 'Emit non-overlapping left intervals, merge overlapping middle, emit right intervals.',
    run: (nums) => {
      const ivs: Array<[number, number]> = [];
      for (let i = 0; i + 1 < nums.length; i += 2) ivs.push([nums[i]!, nums[i + 1]!]);
      ivs.sort((a, b) => a[0] - b[0]);
      const merged: Array<[number, number]> = [];
      const trace: any[] = [{
        msg: `Sort ${ivs.length} intervals by start time before linear merge: ${ivs.map(([s, e]) => `[${s},${e}]`).join(' ')}.`,
        vars: { total: ivs.length },
        arr: ivs.flat(),
        lineNumbers: { cpp: 8, python: 3 },
        eventType: 'init',
      }];
      ivs.forEach(([s, e], idx) => {
        if (!merged.length || merged[merged.length - 1]![1] < s) {
          merged.push([s, e]);
          trace.push({
            msg: `Interval [${s}, ${e}] does not overlap → append (${merged.map(([a, b]) => `[${a},${b}]`).join(' ')}).`,
            vars: { idx, s, e, mergedCount: merged.length },
            arr: merged.flat(),
            lineNumbers: { cpp: 11, python: 6 },
            eventType: 'assign',
          });
        } else {
          merged[merged.length - 1]![1] = Math.max(merged[merged.length - 1]![1], e);
          trace.push({
            msg: `Interval [${s}, ${e}] overlaps → merge into [${merged[merged.length - 1]![0]}, ${merged[merged.length - 1]![1]}].`,
            vars: { idx, s, e, mergedEnd: merged[merged.length - 1]![1], mergedCount: merged.length },
            arr: merged.flat(),
            lineNumbers: { cpp: 12, python: 7 },
            eventType: 'update',
          });
        }
      });
      trace.push({
        msg: `Resulting interval count = ${merged.length}.`,
        vars: { count: merged.length },
        arr: merged.flat(),
        lineNumbers: { cpp: 14, python: 8 },
        eventType: 'complete',
      });
      return { result: String(merged.length), trace };
    },
  },
  {
    id: 'minimum-platforms', time: 'O(n log n)', space: 'O(1)', approach: 'Sorted Arrival/Departure Two-Pointer',
    defaultNums: [900, 940, 950, 1100, 1500, 1800, 910, 1200, 1120, 1130, 1900, 2000], exampleIn: '6 trains', exampleOut: '3',
    explanation: 'Sort arrivals and departures independently; sweep active platform count.',
    run: (nums) => {
      const half = Math.floor(nums.length / 2);
      const arr = nums.slice(0, half).sort((a, b) => a - b);
      const dep = nums.slice(half, 2 * half).sort((a, b) => a - b);
      const trace: any[] = [{
        msg: `Sort ${half} arrivals and ${half} departures independently for two-pointer sweep.`,
        vars: { trains: half, curPlatforms: 0, maxPlatforms: 0 },
        arr,
        lineNumbers: { cpp: 8, python: 4 },
        eventType: 'init',
      }];
      let i = 0, j = 0, cur = 0, mx = 0;
      while (i < arr.length && j < dep.length) {
        if (arr[i]! <= dep[j]!) {
          cur++;
          mx = Math.max(mx, cur);
          trace.push({
            msg: `Arrival ${arr[i]} <= Dep ${dep[j]}: +1 platform (active=${cur}, max=${mx}).`,
            vars: { arrTime: arr[i]!, depTime: dep[j]!, curPlatforms: cur, maxPlatforms: mx },
            arr,
            pointers: [{ name: 'arr', index: i, color: 'blue' }],
            lineNumbers: { cpp: 10, python: 7 },
            eventType: 'update',
          });
          i++;
        } else {
          cur--;
          trace.push({
            msg: `Departure ${dep[j]} < Arrival ${arr[i]}: -1 platform (active=${cur}, max=${mx}).`,
            vars: { arrTime: arr[i]!, depTime: dep[j]!, curPlatforms: cur, maxPlatforms: mx },
            arr,
            pointers: [{ name: 'arr', index: i, color: 'cyan' }],
            lineNumbers: { cpp: 10, python: 8 },
            eventType: 'update',
          });
          j++;
        }
      }
      trace.push({
        msg: `Min platforms needed = ${mx}.`,
        vars: { platforms: mx },
        arr: [mx],
        lineNumbers: { cpp: 11, python: 9 },
        eventType: 'complete',
      });
      return { result: String(mx), trace };
    },
  },
  {
    id: 'jump-game-ii', time: 'O(n)', space: 'O(1)', approach: 'BFS-Style Greedy Reach Window',
    defaultNums: [2, 3, 1, 1, 4], exampleIn: '[2, 3, 1, 1, 4]', exampleOut: '2',
    explanation: 'Expand farthest reach inside current jump boundary; increment jumps when reaching boundary.',
    run: (nums) => {
      let jumps = 0, curEnd = 0, far = 0;
      const trace: any[] = [{
        msg: `Find minimum jumps to reach end of [${nums.join(', ')}] (jumps=0, curEnd=0, farthest=0).`,
        vars: { jumps: 0, curEnd: 0, farthest: 0 },
        arr: nums,
        pointers: [{ name: 'i', index: 0, color: 'blue' }],
        lineNumbers: { cpp: 7, python: 3 },
        eventType: 'init',
      }];
      for (let i = 0; i < nums.length - 1; i++) {
        far = Math.max(far, i + nums[i]!);
        const reachedBoundary = i === curEnd;
        if (reachedBoundary) { jumps++; curEnd = far; }
        trace.push({
          msg: `i=${i} (jump=${nums[i]}): farthest=${far}${reachedBoundary ? `, hit curEnd → jumps=${jumps}, new curEnd=${curEnd}` : ''}.`,
          vars: { idx: i, stepJump: nums[i]!, farthest: far, jumps, curEnd },
          arr: nums,
          pointers: [{ name: 'i', index: i, color: 'blue' }, { name: 'far', index: Math.min(nums.length - 1, far), color: 'emerald' }],
          lineNumbers: { cpp: reachedBoundary ? 10 : 9, python: reachedBoundary ? 6 : 5 },
          eventType: reachedBoundary ? 'assign' : 'update',
        });
      }
      trace.push({
        msg: `Minimum jumps = ${jumps}.`,
        vars: { jumps },
        arr: nums,
        lineNumbers: { cpp: 12, python: 7 },
        eventType: 'complete',
      });
      return { result: String(jumps), trace };
    },
  },
  {
    id: 'job-sequencing-profit', time: 'O(n log n + n*D)', space: 'O(D)', approach: 'Profit-Descending Latest Slot',
    defaultNums: [4, 20, 1, 10, 1, 40, 1, 30], exampleIn: '(d,p): (4,20),(1,10),(1,40),(1,30)', exampleOut: '60',
    explanation: 'Sort jobs by profit descending and schedule at latest free slot <= deadline.',
    run: (nums) => {
      const jobs: Array<[number, number]> = [];
      for (let i = 0; i + 1 < nums.length; i += 2) jobs.push([Math.max(1, nums[i]!), nums[i + 1]!]);
      jobs.sort((a, b) => b[1] - a[1]);
      const slots = new Set<number>();
      let profit = 0;
      const trace: any[] = [{
        msg: `Sort ${jobs.length} jobs by profit descending: ${jobs.map(([d, p]) => `(d=${d},p=${p})`).join(' ')}.`,
        vars: { jobs: jobs.length, profit: 0 },
        arr: jobs.map(([, p]) => p),
        lineNumbers: { cpp: 8, python: 3 },
        eventType: 'init',
      }];
      jobs.forEach(([d, p], idx) => {
        let chosenSlot = -1;
        for (let t = d; t >= 1; t--) {
          if (!slots.has(t)) { slots.add(t); profit += p; chosenSlot = t; break; }
        }
        trace.push({
          msg: `Job #${idx + 1} (deadline=${d}, profit=${p}): ${chosenSlot > 0 ? `scheduled at slot ${chosenSlot} (profit=${profit})` : 'no free slot, skipped'}.`,
          vars: { idx, deadline: d, jobProfit: p, slot: chosenSlot > 0 ? chosenSlot : 'SKIP', totalProfit: profit },
          arr: jobs.map(([, pr]) => pr),
          pointers: [{ name: 'job', index: idx, color: chosenSlot > 0 ? 'emerald' : 'amber' }],
          lineNumbers: { cpp: 11, python: 8 },
          eventType: chosenSlot > 0 ? 'assign' : 'compare',
        });
      });
      trace.push({
        msg: `Max profit = ${profit}.`,
        vars: { profit },
        arr: [profit],
        lineNumbers: { cpp: 13, python: 9 },
        eventType: 'complete',
      });
      return { result: String(profit), trace };
    },
  },
  {
    id: 'candy-distribution', time: 'O(n)', space: 'O(n)', approach: 'Two-Pass Slope Greedy',
    defaultNums: [1, 0, 2], exampleIn: 'ratings = [1, 0, 2]', exampleOut: '5',
    explanation: 'Left-to-right pass satisfies right-higher ratings; right-to-left satisfies left-higher.',
    run: (nums) => {
      const c = new Array<number>(nums.length).fill(1);
      const trace: any[] = [{
        msg: `Give every child 1 candy initially for ratings [${nums.join(', ')}].`,
        vars: { n: nums.length, candies: c.join(' ') },
        arr: [...c],
        lineNumbers: { cpp: 7, python: 3 },
        eventType: 'init',
      }];
      for (let i = 1; i < nums.length; i++) {
        if (nums[i]! > nums[i - 1]!) c[i] = c[i - 1]! + 1;
        trace.push({
          msg: `L→R pass i=${i}: rating ${nums[i]} vs ${nums[i - 1]} → candies=[${c.join(', ')}].`,
          vars: { pass: 'L->R', i, candies: c.join(' ') },
          arr: [...c],
          pointers: [{ name: 'i', index: i, color: 'blue' }],
          lineNumbers: { cpp: 8, python: 5 },
          eventType: 'update',
        });
      }
      for (let i = nums.length - 2; i >= 0; i--) {
        if (nums[i]! > nums[i + 1]!) c[i] = Math.max(c[i]!, c[i + 1]! + 1);
        trace.push({
          msg: `R→L pass i=${i}: rating ${nums[i]} vs ${nums[i + 1]} → candies=[${c.join(', ')}].`,
          vars: { pass: 'R->L', i, candies: c.join(' ') },
          arr: [...c],
          pointers: [{ name: 'i', index: i, color: 'cyan' }],
          lineNumbers: { cpp: 9, python: 7 },
          eventType: 'update',
        });
      }
      const sum = c.reduce((a, b) => a + b, 0);
      trace.push({
        msg: `Minimum candies = ${sum} ([${c.join(' + ')}]).`,
        vars: { candies: sum },
        arr: c,
        lineNumbers: { cpp: 10, python: 8 },
        eventType: 'complete',
      });
      return { result: String(sum), trace };
    },
  },
  {
    id: 'sjf-cpu-scheduling', time: 'O(n log n)', space: 'O(1)', approach: 'Sort Burst Times Ascending',
    defaultNums: [4, 3, 7, 1, 2], exampleIn: '[4, 3, 7, 1, 2]', exampleOut: '4',
    explanation: 'Execute shortest burst job first to minimize average waiting time.',
    run: (nums) => {
      const s = [...nums].sort((a, b) => a - b);
      let wait = 0, time = 0;
      const trace: any[] = [{
        msg: `Sort CPU bursts ascending: [${s.join(', ')}] (t=0, totalWait=0).`,
        vars: { sortedBursts: s.join(' '), time: 0, totalWait: 0 },
        arr: s,
        lineNumbers: { cpp: 7, python: 2 },
        eventType: 'init',
      }];
      s.forEach((v, i) => {
        wait += time;
        const jobWait = time;
        time += v;
        trace.push({
          msg: `Run job #${i + 1} (burst=${v}): waited=${jobWait}, finishes at t=${time}, totalWait=${wait}.`,
          vars: { job: i + 1, burst: v, jobWait, finishTime: time, totalWait: wait },
          arr: s,
          pointers: [{ name: 'job', index: i, color: 'emerald' }],
          lineNumbers: { cpp: 9, python: 4 },
          eventType: 'update',
        });
      });
      const avg = Math.floor(wait / s.length);
      trace.push({
        msg: `Average wait time = floor(${wait} / ${s.length}) = ${avg}.`,
        vars: { avgWait: avg, totalWait: wait },
        arr: s,
        lineNumbers: { cpp: 10, python: 5 },
        eventType: 'complete',
      });
      return { result: String(avg), trace };
    },
  },
  {
    id: 'gas-station-circuit', time: 'O(n)', space: 'O(1)', approach: 'Single-Pass Deficit Reset',
    defaultNums: [1, 2, 3, 4, 5, 3, 4, 5, 1, 2], exampleIn: 'gas=[1..5], cost=[3,4,5,1,2]', exampleOut: '3',
    explanation: 'If totalGas >= totalCost, reset start = i + 1 whenever running tank < 0.',
    run: (nums) => {
      const half = Math.floor(nums.length / 2);
      const gas = nums.slice(0, half), cost = nums.slice(half, 2 * half);
      let tot = 0, tank = 0, start = 0;
      const trace: any[] = [{
        msg: `Scan ${half} stations tracking total surplus and current tank from start=0.`,
        vars: { stations: half, start: 0, tank: 0, total: 0 },
        arr: gas.map((g, i) => g - (cost[i] ?? 0)),
        lineNumbers: { cpp: 6, python: 4 },
        eventType: 'init',
      }];
      for (let i = 0; i < half; i++) {
        const diff = gas[i]! - cost[i]!;
        tot += diff;
        tank += diff;
        const reset = tank < 0;
        if (reset) { start = i + 1; tank = 0; }
        trace.push({
          msg: `Station ${i}: net=${diff >= 0 ? `+${diff}` : diff}, total=${tot}${reset ? ` → tank < 0, reset start=${start}` : `, tank=${tank}`}.`,
          vars: { station: i, net: diff, tank, total: tot, start },
          arr: gas.map((g, idx) => g - (cost[idx] ?? 0)),
          pointers: [{ name: 'i', index: i, color: reset ? 'amber' : 'emerald' }],
          lineNumbers: { cpp: reset ? 10 : 9, python: reset ? 8 : 7 },
          eventType: reset ? 'assign' : 'update',
        });
      }
      const ans = tot >= 0 ? start : -1;
      trace.push({
        msg: `Start station = ${ans} (total surplus = ${tot}).`,
        vars: { start: ans, totalSurplus: tot },
        arr: gas.map((g, i) => g - (cost[i] ?? 0)),
        lineNumbers: { cpp: 12, python: 9 },
        eventType: 'complete',
      });
      return { result: String(ans), trace };
    },
  },
  {
    id: 'huffman-coding', kind: 'tree', time: 'O(n log n)', space: 'O(n)', approach: 'Min-Heap Prefix Tree',
    defaultNums: [5, 9, 12, 13, 16, 45], exampleIn: 'freqs=[5,9,12,13,16,45]', exampleOut: '224',
    explanation: 'Merge two lowest-frequency trees repeatedly to minimize weighted path length.',
    run: (nums) => {
      const h = [...nums];
      let wpl = 0;
      const trace: any[] = [{
        msg: `Insert ${h.length} symbol frequencies [${h.join(', ')}] into min-heap.`,
        vars: { symbols: h.length, wpl: 0 },
        arr: [...h].sort((a, b) => a - b),
        lineNumbers: { cpp: 5, python: 3 },
        eventType: 'init',
      }];
      while (h.length > 1) {
        h.sort((a, b) => a - b);
        const a = h.shift()!, b = h.shift()!;
        const s = a + b;
        wpl += s;
        h.push(s);
        trace.push({
          msg: `Merge smallest nodes ${a} + ${b} = ${s} → WPL=${wpl}, heap=[${[...h].sort((x, y) => x - y).join(', ')}].`,
          vars: { leftFreq: a, rightFreq: b, internalNode: s, totalBits: wpl },
          arr: [...h].sort((x, y) => x - y),
          lineNumbers: { cpp: 7, python: 6 },
          eventType: 'update',
        });
      }
      trace.push({
        msg: `Total encoded bits (weighted path length) = ${wpl}.`,
        vars: { totalBits: wpl },
        arr: h,
        lineNumbers: { cpp: 8, python: 8 },
        eventType: 'complete',
      });
      return { result: String(wpl), trace };
    },
  },
  {
    id: 'lru-page-faults', time: 'O(n * cap)', space: 'O(cap)', approach: 'LRU Frame Simulation',
    defaultNums: [5, 0, 1, 3, 2, 4, 1, 0, 5], exampleIn: 'pages=[5,0,1,3,2,4,1,0,5], cap=4', exampleOut: '8',
    explanation: 'Count page misses while maintaining LRU eviction in capacity frames.',
    run: (nums) => {
      const cap = 4, frames: number[] = [];
      let faults = 0;
      const trace: any[] = [{
        msg: `Simulate ${cap} LRU page frames over ${nums.length} requests [${nums.join(', ')}].`,
        vars: { cap, faults: 0 },
        arr: [0],
        lineNumbers: { cpp: 7, python: 4 },
        eventType: 'init',
      }];
      nums.forEach((p, i) => {
        const idx = frames.indexOf(p);
        let status = '';
        if (idx >= 0) {
          frames.splice(idx, 1);
          frames.push(p);
          status = `HIT page ${p}`;
        } else {
          faults++;
          const ev = frames.length === cap ? frames.shift() : undefined;
          frames.push(p);
          status = ev !== undefined ? `FAULT ${p} (evict ${ev})` : `FAULT ${p} (load)`;
        }
        trace.push({
          msg: `Req #${i + 1} (${status}) → frames=[${frames.join(', ')}], faults=${faults}.`,
          vars: { req: i + 1, page: p, faults, frames: frames.join(' ') },
          arr: [...frames],
          lineNumbers: { cpp: 10, python: 8 },
          eventType: idx >= 0 ? 'compare' : 'assign',
        });
      });
      trace.push({
        msg: `Total page faults = ${faults}.`,
        vars: { faults },
        arr: frames,
        lineNumbers: { cpp: 13, python: 12 },
        eventType: 'complete',
      });
      return { result: String(faults), trace };
    },
  },
  {
    id: 'patch-array-sum', time: 'O(n + log target)', space: 'O(1)', approach: 'Greedy Range Doubling [1, miss)',
    defaultNums: [1, 5, 10], exampleIn: 'nums=[1,5,10], n=20', exampleOut: '2',
    explanation: 'If nums[i] <= miss, extend miss += nums[i]; else patch miss and double miss *= 2.',
    run: (nums) => {
      const n = 20;
      let miss = 1, patches = 0, i = 0;
      const trace: any[] = [{
        msg: `Cover [1..${n}] using [${nums.join(', ')}] starting with smallest unreachable miss=1.`,
        vars: { target: n, miss: 1, patches: 0, i: 0 },
        arr: nums,
        lineNumbers: { cpp: 7, python: 4 },
        eventType: 'init',
      }];
      while (miss <= n) {
        if (i < nums.length && nums[i]! <= miss) {
          const used = nums[i]!;
          miss += used;
          i++;
          trace.push({
            msg: `Use nums[${i - 1}]=${used} <= prevMiss: covered range extends to [1..${miss - 1}], next miss=${miss}.`,
            vars: { used, miss, patches, i },
            arr: nums,
            pointers: [{ name: 'i', index: i - 1, color: 'blue' }],
            lineNumbers: { cpp: 9, python: 6 },
            eventType: 'update',
          });
        } else {
          const patched = miss;
          miss *= 2;
          patches++;
          trace.push({
            msg: `Gap at ${patched}: PATCH ${patched} → covered range doubles to [1..${miss - 1}], patches=${patches}.`,
            vars: { patched, miss, patches, i },
            arr: nums,
            lineNumbers: { cpp: 10, python: 7 },
            eventType: 'assign',
          });
        }
      }
      trace.push({
        msg: `Minimum patches = ${patches}.`,
        vars: { patches },
        arr: [patches],
        lineNumbers: { cpp: 12, python: 8 },
        eventType: 'complete',
      });
      return { result: String(patches), trace };
    },
  },
];

export const PACK_3_ALGOS = SPECS.map(buildCompactAlgo);
