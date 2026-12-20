# AlgoVision AI — Algorithm & Problem Catalog

All problem statements, examples, and explanations in AlgoVision AI are **originally authored** for educational clarity.

**Status Legend:** `Planned` | `Implemented` | `Under review` | `Verified` | `Published` (`Production ready`)

---

## Curriculum Manifest Summary (A2Z DSA Sheet)

- **Total Topics:** 17 (organized into Beginner, Intermediate, and Advanced subtopics with prerequisites)
- **Total Curriculum Problems:** 407 (in `packages/algo-engine/src/curriculum/`)
- **Published Interactive & Verified Problems:** 407 (derived automatically from `publicationStatus === 'Published'`)
- **Planned Problems (`Planned`):** 0 (all 407 problems have verified C++17 & Python 3 reference implementations, independent test cases, and deterministic visual traces; see [ALGORITHM_AUDIT.md](./ALGORITHM_AUDIT.md))

---

## Batch 1–4 — Implemented, Tested & Production Ready (60 Initial Problems)

### Dynamic Programming
| ID | Title | Subtopic | Difficulty | Approaches | Verified Languages | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `fibonacci` | Fibonacci Sequence | 1D Linear DP | Easy | Tabulation, Rolling Variables | TypeScript, C++17, Python 3 | `Production ready` |
| `knapsack-01` | 0/1 Knapsack | 2D Choice DP | Medium | 2D Tabulation + Backtrack | TypeScript, C++17, Python 3 | `Production ready` |
| `lcs` | Longest Common Subsequence | String DP | Medium | 2D Tabulation + Reconstruction | TypeScript, C++17, Python 3 | `Production ready` |
| `coin-change` | Minimum Coin Change | Unbounded Knapsack DP | Medium | Bottom-Up 1D DP | TypeScript, C++17, Python 3 | `Production ready` |
| `lis` | Longest Increasing Subsequence | Subsequence DP | Medium | Bottom-Up 1D DP | TypeScript, C++17, Python 3 | `Production ready` |
| `edit-distance` | Edit Distance (Levenshtein) | String Transformation DP | Hard | 2D Levenshtein Tabulation | TypeScript, C++17, Python 3 | `Production ready` |

### Arrays
| ID | Title | Subtopic | Difficulty | Approaches | Verified Languages | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `two-sum` | Two Sum | Hashing & Pair Search | Easy | Brute Force, Hash Map | TypeScript, C++17, Python 3 | `Production ready` |
| `kadane-max-subarray` | Maximum Subarray (Kadane's) | Subarray Optimization | Medium | Kadane's Linear Scan | TypeScript, C++17, Python 3 | `Production ready` |
| `dutch-national-flag` | Dutch National Flag (0/1/2 Sort) | Three-Way Partitioning | Medium | Three-Pointer Partition | TypeScript, C++17, Python 3 | `Production ready` |
| `rotate-array` | Rotate Array by K Steps | In-Place Reversal | Medium | Three-Reversal Algorithm | TypeScript, C++17, Python 3 | `Production ready` |
| `three-sum` | Three Sum (Unique Triplets) | Sorting + Two Pointers | Medium | Sort + Two Pointers | TypeScript, C++17, Python 3 | `Production ready` |
| `majority-element` | Majority Element (Boyer-Moore) | Voting Algorithm | Easy | Boyer-Moore Voting | TypeScript, C++17, Python 3 | `Production ready` |
| `merge-intervals` | Merge Overlapping Intervals | Interval Scheduling | Medium | Sort by Start + Merge | TypeScript, C++17, Python 3 | `Production ready` |

### Sorting
| ID | Title | Subtopic | Difficulty | Approaches | Verified Languages | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `bubble-sort` | Bubble Sort | Comparison Exchange | Easy | Early-Exit Bubble Sort | TypeScript, C++17, Python 3 | `Production ready` |
| `selection-sort` | Selection Sort | In-Place Selection | Easy | Standard Selection Sort | TypeScript, C++17, Python 3 | `Production ready` |
| `insertion-sort` | Insertion Sort | Incremental Sort | Easy | Shift-Based Insertion | TypeScript, C++17, Python 3 | `Production ready` |
| `merge-sort` | Merge Sort | Divide & Conquer | Medium | Top-Down Merge Sort | TypeScript, C++17, Python 3 | `Production ready` |
| `quick-sort` | Quick Sort | Partitioning | Medium | Lomuto Partition Quick Sort | TypeScript, C++17, Python 3 | `Production ready` |
| `counting-sort` | Counting Sort | Non-Comparison Sort | Easy | Frequency Counting | TypeScript, C++17, Python 3 | `Production ready` |

### Binary Search
| ID | Title | Subtopic | Difficulty | Approaches | Verified Languages | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `binary-search` | Binary Search | Classic Search | Easy | Iterative Binary Search | TypeScript, C++17, Python 3 | `Production ready` |
| `lower-bound` | Lower Bound (First >= Target) | Boundary Search | Easy | Half-Open `[low, high)` | TypeScript, C++17, Python 3 | `Production ready` |
| `upper-bound` | Upper Bound (First > Target) | Boundary Search | Easy | Half-Open `[low, high)` | TypeScript, C++17, Python 3 | `Production ready` |
| `search-rotated-array` | Search in Rotated Sorted Array | Modified Binary Search | Medium | Sorted-Half Check | TypeScript, C++17, Python 3 | `Production ready` |
| `peak-element` | Find Peak Element | Unsorted Binary Search | Medium | Slope Binary Search | TypeScript, C++17, Python 3 | `Production ready` |
| `kth-missing-positive` | Kth Missing Positive Number | Index-Offset Invariant | Easy | Index-Offset Binary Search | TypeScript, C++17, Python 3 | `Production ready` |
| `koko-eating-bananas` | Koko Eating Bananas | Binary Search on Answer | Medium | BS on Speed | TypeScript, C++17, Python 3 | `Production ready` |
| `shipping-capacity` | Ship Packages Within D Days | Binary Search on Answer | Medium | BS on Capacity | TypeScript, C++17, Python 3 | `Production ready` |
| `search-2d-matrix` | Search a 2D Sorted Matrix | 2D Matrix Search | Medium | Flattened 1D Binary Search | TypeScript, C++17, Python 3 | `Production ready` |

### Strings
| ID | Title | Subtopic | Difficulty | Approaches | Verified Languages | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `valid-palindrome` | Palindrome Check (Two Pointers) | Two Pointers | Easy | Inward Two Pointers | TypeScript, C++17, Python 3 | `Production ready` |
| `valid-anagram` | Valid Anagram | Frequency Counting | Easy | 26-Bucket Balance | TypeScript, C++17, Python 3 | `Production ready` |
| `kmp-pattern-search` | KMP Pattern Matching | Linear Pattern Matching | Hard | KMP LPS | TypeScript, C++17, Python 3 | `Production ready` |

### Linked Lists
| ID | Title | Subtopic | Difficulty | Approaches | Verified Languages | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `reverse-linked-list` | Reverse Singly Linked List | Pointer Rewiring | Easy | Iterative 3-Pointer | TypeScript, C++17, Python 3 | `Production ready` |
| `middle-linked-list` | Middle of Linked List | Fast & Slow Pointers | Easy | Tortoise & Hare | TypeScript, C++17, Python 3 | `Production ready` |
| `linked-list-cycle` | Linked List Cycle (Floyd) | Cycle Detection | Easy | Floyd's Cycle Detection | TypeScript, C++17, Python 3 | `Production ready` |
| `merge-two-sorted-lists` | Merge Two Sorted Lists | Sorted Merge | Easy | Dummy Sentinel Merge | TypeScript, C++17, Python 3 | `Production ready` |
| `palindrome-linked-list` | Palindrome Linked List | Middle + Reversal | Easy | Reverse Second Half | TypeScript, C++17, Python 3 | `Production ready` |

### Sliding Window
| ID | Title | Subtopic | Difficulty | Approaches | Verified Languages | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `longest-unique-substring` | Longest Unique Substring | Variable Window | Medium | Last-Seen Jump Window | TypeScript, C++17, Python 3 | `Production ready` |
| `min-window-substring` | Minimum Window Substring | Frequency Deficit | Hard | Expand-Contract Window | TypeScript, C++17, Python 3 | `Production ready` |

### Recursion & Backtracking
| ID | Title | Subtopic | Difficulty | Approaches | Verified Languages | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `subsets-backtracking` | Subsets (Power Set) | Include / Exclude Tree | Medium | Backtracking DFS | TypeScript, C++17, Python 3 | `Production ready` |
| `permutations-backtracking` | All Permutations | In-Place Swap | Medium | Swap Backtracking | TypeScript, C++17, Python 3 | `Production ready` |
| `combination-sum` | Combination Sum | Unbounded Choice | Medium | Pick-Stay / Skip DFS | TypeScript, C++17, Python 3 | `Production ready` |

### Stacks, Queues & Graphs
| ID | Title | Subtopic | Difficulty | Approaches | Verified Languages | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `valid-parentheses` | Balanced Brackets | LIFO Matching | Easy | LIFO Stack | TypeScript, C++17, Python 3 | `Production ready` |
| `next-greater-element` | Next Greater Element | Monotonic Stack | Medium | Monotonic Decreasing | TypeScript, C++17, Python 3 | `Production ready` |
| `stock-span` | Stock Span Problem | Previous Greater | Medium | Monotonic Decreasing | TypeScript, C++17, Python 3 | `Production ready` |
| `largest-rectangle-histogram` | Largest Rectangle in Histogram | Monotonic Increasing | Hard | Sentinel Stack | TypeScript, C++17, Python 3 | `Production ready` |
| `sliding-window-maximum` | Sliding Window Maximum | Monotonic Deque | Hard | Decreasing Deque | TypeScript, C++17, Python 3 | `Production ready` |
| `graph-bfs` | Breadth-First Search (BFS) | Graph Traversal | Easy | FIFO Queue BFS | TypeScript | `Production ready` |
| `graph-dfs` | Depth-First Search (DFS) | Graph Traversal | Easy | Recursive DFS | TypeScript, C++17, Python 3 | `Production ready` |
| `topological-sort` | Topological Sort (Kahn's BFS) | DAG Ordering | Medium | Kahn's In-Degree BFS | TypeScript, C++17, Python 3 | `Production ready` |
| `dijkstra-shortest-path` | Dijkstra's Shortest Path | Weighted Shortest Path | Medium | Priority Queue Relaxation | TypeScript, C++17, Python 3 | `Production ready` |

### Binary Trees, BST & Heaps
| ID | Title | Subtopic | Difficulty | Approaches | Verified Languages | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `bt-inorder-traversal` | Binary Tree Inorder Traversal | DFS Traversals | Easy | Recursive DFS | TypeScript, C++17, Python 3 | `Production ready` |
| `bt-level-order` | Binary Tree Level-Order (BFS) | BFS Traversal | Medium | FIFO Queue Level-Order | TypeScript, C++17, Python 3 | `Production ready` |
| `validate-bst` | Validate Binary Search Tree | BST Bounds | Medium | Min/Max Ancestor Bounds | TypeScript, C++17, Python 3 | `Production ready` |
| `kth-largest-element` | Kth Largest Element (Min-Heap) | Top-K Min-Heap | Medium | Size-K Min-Heap | TypeScript, C++17, Python 3 | `Production ready` |
| `top-k-frequent` | Top K Frequent Elements | Frequency + Heap | Medium | Hash Map + Min-Heap | TypeScript, C++17, Python 3 | `Production ready` |

### Greedy, Math & Advanced Data Structures
| ID | Title | Subtopic | Difficulty | Approaches | Verified Languages | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `activity-selection` | Activity Selection (Greedy) | Interval Scheduling | Easy | Earliest Finish Time | TypeScript, C++17, Python 3 | `Production ready` |
| `jump-game` | Jump Game (Reachability) | Farthest Reach | Medium | Farthest Reach Greedy | TypeScript, C++17, Python 3 | `Production ready` |
| `sieve-eratosthenes` | Sieve of Eratosthenes | Prime Number Sieve | Easy | Classic Sieve | TypeScript, C++17, Python 3 | `Production ready` |
| `binary-exponentiation` | Binary Exponentiation (Fast Power) | Bitwise Exponentiation | Medium | Iterative Squaring | TypeScript, C++17, Python 3 | `Production ready` |
| `union-find-dsu` | Disjoint Set Union (Union-Find) | Path Compression + Rank | Medium | DSU | TypeScript, C++17, Python 3 | `Production ready` |

---

## Upcoming Batches (Planned)

### Batch 2: Arrays, Binary Search on Answer, Sorting & Strings
- Arrays: Three Sum, Majority Element (Boyer-Moore), Merge Intervals, Inversion Count (`Planned`)
- Sorting: Heap Sort, Counting Sort, Radix Sort (`Planned`)
- Binary Search on Answer: Upper Bound, Peak Element, Kth Missing Positive, Sqrt/Nth Root, Koko Eating Bananas, Bouquet Days, Smallest Divisor, Shipping Capacity, Aggressive Cows, Book Allocation, Split Array, Painter's Partition, Gas Station Distance, 2D Matrix Search (`Planned`)
- Strings: Palindrome Check, Valid Anagram, KMP, Z-Algorithm, Rabin-Karp (`Planned`)

### Batch 3: Linked Lists, Stacks/Queues, Sliding Window & Recursion
- Linked Lists: Reversal, Middle Node, Floyd's Cycle, Merge Two Lists, Intersection, Palindrome, Reverse in K-Groups (`Planned`)
- Stacks & Queues: Next Greater Element, Stock Span, Largest Rectangle in Histogram, Sliding Window Maximum, Expression Evaluation (`Planned`)
- Sliding Window: Longest Unique Substring, Minimum Window Substring (`Planned`)
- Recursion & Backtracking: Subsets, Permutations, Combination Sum, N-Queens, Sudoku Solver, Word Search (`Planned`)

### Batch 4: Trees, Heaps, Graphs, Greedy, Advanced DP & Advanced DS
- Heaps: Min/Max Heap, Heapify, Kth Largest, Top K Frequent, Median Stream (`Planned`)
- Binary Trees & BST: Traversals, Height, Diameter, Balanced Tree, LCA, Views, BST Insert/Delete (`Planned`)
- Graphs: DFS, Cycle Detection, Topological Sort, Dijkstra, Bellman-Ford, Floyd-Warshall, Prim, Kruskal, DSU, SCC (`Planned`)
- Greedy: Activity Selection, Fractional Knapsack, Job Sequencing, Jump Game, Huffman Coding (`Planned`)
- Advanced DP: Climbing Stairs, Frog Jump, House Robber, Grid Paths, Min Path Sum, Subset Sum, Partition Equal Subset, Unbounded Knapsack, LIS, Edit Distance, Stock Trading, Matrix Chain Multiplication (`Planned`)
- Advanced DS: Trie, Segment Tree, Lazy Propagation, Fenwick Tree, Sparse Table (`Planned`)
- Math & Bit Manipulation: GCD/LCM, Sieve of Eratosthenes, Binary Exponentiation, XOR Patterns (`Planned`)

---

## Batch 5 (A2Z Sheet Batch 1) — Implemented, Tested & Production Ready (15 New Problems, Total = 75)

### Binary Search on Answers (11 New + 3 Existing = Complete 14/14 Coverage)
| ID | Title | Subtopic | Difficulty | Approaches | Verified Languages | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `sqrt-x` | Square Root of Integer (Floor) | Binary Search on Answers | Easy | Binary Search on Answer | TypeScript, C++17, Python 3 | `Production ready` |
| `nth-root` | Nth Root of an Integer | Binary Search on Answers | Easy | Binary Search with Overflow Guard | TypeScript, C++17, Python 3 | `Production ready` |
| `min-days-bouquets` | Minimum Days to Make Bouquets | Binary Search on Answers | Medium | Binary Search on Days | TypeScript, C++17, Python 3 | `Production ready` |
| `smallest-divisor` | Smallest Divisor Given a Threshold | Binary Search on Answers | Medium | Binary Search on Divisor | TypeScript, C++17, Python 3 | `Production ready` |
| `aggressive-cows` | Aggressive Cows (Max Min Distance) | Binary Search on Answers | Hard | Sort + Binary Search on Distance | TypeScript, C++17, Python 3 | `Production ready` |
| `book-allocation` | Book Allocation Problem | Binary Search on Answers | Hard | Binary Search on Max Pages | TypeScript, C++17, Python 3 | `Production ready` |
| `split-array-largest-sum` | Split Array Largest Sum | Binary Search on Answers | Hard | Binary Search on Subarray Sum | TypeScript, C++17, Python 3 | `Production ready` |
| `painters-partition` | Painter’s Partition Problem | Binary Search on Answers | Hard | Binary Search on Partition Time | TypeScript, C++17, Python 3 | `Production ready` |
| `minimize-max-gas-station` | Minimize Max Distance to Gas Station | Binary Search on Answers | Hard | Continuous Binary Search on Gap | TypeScript, C++17, Python 3 | `Production ready` |
| `median-two-sorted-arrays` | Median of Two Sorted Arrays | Binary Search on Answers | Hard | Binary Search on Partition | TypeScript, C++17, Python 3 | `Production ready` |
| `kth-element-two-sorted` | Kth Element of Two Sorted Arrays | Binary Search on Answers | Hard | Binary Search on K-Partition | TypeScript, C++17, Python 3 | `Production ready` |

### Arrays, DP & Linked Lists (4 New)
| ID | Title | Subtopic | Difficulty | Approaches | Verified Languages | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `trapping-rainwater` | Trapping Rainwater | Two Pointers & Hard Arrays | Hard | Two Pointers (O(1) Space) | TypeScript, C++17, Python 3 | `Production ready` |
| `count-inversions` | Count Inversions in Array | Divide & Conquer Arrays | Hard | Merge Sort Divide & Conquer | TypeScript, C++17, Python 3 | `Production ready` |
| `climbing-stairs` | Climbing Stairs | 1D Linear DP | Easy | 1D Tabulation | TypeScript, C++17, Python 3 | `Production ready` |
| `remove-nth-from-end` | Remove Nth Node from End | Fast & Slow Pointers | Medium | One-Pass Two Pointers | TypeScript, C++17, Python 3 | `Production ready` |

---

## Batch 6 (A2Z Sheet Batch 2) — Implemented, Tested & Production Ready (20 New Problems, Total = 95)

### Arrays (6 New)
| ID | Title | Subtopic | Difficulty | Approaches | Verified Languages | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `largest-element` | Largest & Second Largest Element | Array Traversal & Basics | Easy | Single Pass | TypeScript, C++17, Python 3 | `Production ready` |
| `remove-duplicates-sorted` | Remove Duplicates from Sorted Array | Array Traversal & Basics | Easy | Slow & Fast Two Pointers | TypeScript, C++17, Python 3 | `Production ready` |
| `move-zeros-end` | Move Zeros to End | Array Traversal & Basics | Easy | In-Place Swap Two Pointers | TypeScript, C++17, Python 3 | `Production ready` |
| `missing-number-array` | Find Missing Number in [0..n] | Array Traversal & Basics | Easy | Bitwise XOR Cancellation | TypeScript, C++17, Python 3 | `Production ready` |
| `best-time-buy-sell-stock` | Best Time to Buy & Sell Stock | Prefix & Profit Optimization | Easy | Prefix Minimum Tracking | TypeScript, C++17, Python 3 | `Production ready` |
| `product-except-self` | Product of Array Except Self | Prefix & Suffix Products | Medium | Prefix & Suffix Passes | TypeScript, C++17, Python 3 | `Production ready` |

### Sorting (3 New)
| ID | Title | Subtopic | Difficulty | Approaches | Verified Languages | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `heap-sort` | Heap Sort (In-Place Max Heap) | Hybrid & Specialized Sorts | Medium | In-Place Max-Heap Sort | TypeScript, C++17, Python 3 | `Production ready` |
| `radix-sort` | Radix Sort (LSD) | Non-Comparison Sorts | Medium | LSD Base-10 Radix Sort | TypeScript, C++17, Python 3 | `Production ready` |
| `wiggle-sort` | Wiggle / Wave Sort | Hybrid & Specialized Sorts | Medium | Single-Pass Adjacent Swap | TypeScript, C++17, Python 3 | `Production ready` |

### Linked Lists (4 New)
| ID | Title | Subtopic | Difficulty | Approaches | Verified Languages | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `cycle-entry-point` | Find Starting Node of Cycle | Fast & Slow Pointers | Medium | Floyd’s Two-Phase Detection | TypeScript, C++17, Python 3 | `Production ready` |
| `odd-even-linked-list` | Segregate Odd & Even Index Nodes | Pointer Rewiring | Medium | Odd/Even Pointer Rewiring | TypeScript, C++17, Python 3 | `Production ready` |
| `intersection-two-lists` | Intersection of Two Linked Lists | Two-Pointer Alignment | Easy | Two-Pointer Head Switch | TypeScript, C++17, Python 3 | `Production ready` |
| `rotate-linked-list` | Rotate Linked List Right by K | Cycle & Rewiring | Medium | Circular Ring & Break | TypeScript, C++17, Python 3 | `Production ready` |

### Dynamic Programming (7 New)
| ID | Title | Subtopic | Difficulty | Approaches | Verified Languages | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `frog-jump-dp` | Frog Jump (Min Energy) | 1D Linear DP | Easy | 1D Tabulation | TypeScript, C++17, Python 3 | `Production ready` |
| `house-robber` | House Robber (Max Non-Adjacent Sum) | 1D Linear DP | Medium | 1D Pick / Skip DP | TypeScript, C++17, Python 3 | `Production ready` |
| `unique-paths-grid` | Grid Unique Paths | 2D Grid DP | Medium | 2D Grid Tabulation | TypeScript, C++17, Python 3 | `Production ready` |
| `min-path-sum-grid` | Minimum Path Sum in Grid | 2D Grid DP | Medium | 2D Cost Tabulation | TypeScript, C++17, Python 3 | `Production ready` |
| `subset-sum-target` | Subset Sum Equals Target | Subsequence & Partition DP | Medium | 2D Boolean Tabulation | TypeScript, C++17, Python 3 | `Production ready` |
| `partition-equal-subset-sum` | Partition Equal Subset Sum | Subsequence & Partition DP | Medium | 1D Subset Sum Reduction | TypeScript, C++17, Python 3 | `Production ready` |
| `unbounded-knapsack` | Unbounded Knapsack | Knapsack Patterns | Medium | 1D Forward-Loop DP | TypeScript, C++17, Python 3 | `Production ready` |

---

## Batch 7 (A2Z Sheet Batch 3) — Implemented, Tested & Production Ready (20 New Problems, Total = 115)

### Binary Search (5 New)
| ID | Title | Subtopic | Difficulty | Approaches | Verified Languages | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `search-insert-position` | Search Insert Position | 1D Binary Search & Bounds | Easy | Lower Bound Binary Search | TypeScript, C++17, Python 3 | `Production ready` |
| `first-last-occurrence` | First & Last Occurrence of Target | 1D Binary Search & Bounds | Easy | Two Binary Searches | TypeScript, C++17, Python 3 | `Production ready` |
| `find-min-rotated-array` | Find Minimum in Rotated Sorted Array | Rotated Arrays & Peaks | Medium | Sorted-Half Elimination | TypeScript, C++17, Python 3 | `Production ready` |
| `single-element-sorted` | Single Element in Sorted Array | Rotated Arrays & Peaks | Medium | Index Parity Binary Search | TypeScript, C++17, Python 3 | `Production ready` |
| `search-2d-matrix-ii` | Search Row & Column Sorted Matrix | Binary Search on 2D Matrices | Medium | Top-Right Staircase Search | TypeScript, C++17, Python 3 | `Production ready` |

### Strings (4 New)
| ID | Title | Subtopic | Difficulty | Approaches | Verified Languages | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `longest-palindromic-substring` | Longest Palindromic Substring | Palindromes & Center Expansion | Medium | Expand Around Centers | TypeScript, C++17, Python 3 | `Production ready` |
| `roman-to-integer` | Roman Numeral to Integer | Parsing & Symbol Mapping | Easy | Single-Pass Lookahead | TypeScript, C++17, Python 3 | `Production ready` |
| `rabin-karp-rolling-hash` | Rabin-Karp Rolling Hash Search | Pattern Matching & Rolling Hash | Medium | Polynomial Rolling Hash | TypeScript, C++17, Python 3 | `Production ready` |
| `reverse-words-string` | Reverse Words in a String | Basic String Operations | Medium | Tokenize & Two-Pointer Reverse | TypeScript, C++17, Python 3 | `Production ready` |

### Stacks & Queues (4 New)
| ID | Title | Subtopic | Difficulty | Approaches | Verified Languages | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `min-stack` | Min Stack in O(1) Time | Stack & Queue Foundations | Medium | Value-Min Pair Stack | TypeScript, C++17, Python 3 | `Production ready` |
| `evaluate-rpn` | Evaluate Reverse Polish Notation | Expressions & Monotonic Stacks | Medium | Operand Stack Evaluation | TypeScript, C++17, Python 3 | `Production ready` |
| `asteroid-collision` | Asteroid Collision Simulation | Expressions & Monotonic Stacks | Medium | Stack Collision Simulation | TypeScript, C++17, Python 3 | `Production ready` |
| `remove-k-digits` | Remove K Digits for Smallest Number | Monotonic Stack | Medium | Monotonic Increasing Stack | TypeScript, C++17, Python 3 | `Production ready` |

### Sliding Window & Two Pointers (3 New)
| ID | Title | Subtopic | Difficulty | Approaches | Verified Languages | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `max-sum-subarray-size-k` | Maximum Sum Subarray of Size K | Fixed & Basic Variable Windows | Easy | Fixed Sliding Window | TypeScript, C++17, Python 3 | `Production ready` |
| `max-consecutive-ones-iii` | Max Consecutive Ones III (Flip K Zeros) | Fixed & Basic Variable Windows | Medium | Variable Sliding Window | TypeScript, C++17, Python 3 | `Production ready` |
| `container-with-most-water` | Container With Most Water | Two Pointers | Medium | Greedy Inward Two Pointers | TypeScript, C++17, Python 3 | `Production ready` |

### Graphs & Binary Trees (4 New)
| ID | Title | Subtopic | Difficulty | Approaches | Verified Languages | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `rotting-oranges` | Rotting Oranges (Multi-Source BFS) | Graph Representation & Traversals | Medium | Multi-Source Level-Order BFS | TypeScript, C++17, Python 3 | `Production ready` |
| `bipartite-graph-check` | Check Bipartite Graph (2-Coloring) | Cycles, Bipartite & Topological Sort | Medium | BFS 2-Coloring | TypeScript, C++17, Python 3 | `Production ready` |
| `bt-diameter` | Diameter of Binary Tree | Paths, Views & Diameter | Easy | Bottom-Up Postorder DFS | TypeScript, C++17, Python 3 | `Production ready` |
| `bt-lca` | Lowest Common Ancestor (LCA) | Paths, Views & Diameter | Medium | Single-Pass Recursive DFS | TypeScript, C++17, Python 3 | `Production ready` |

---

## Batch 8 (Full A2Z Curriculum Completion) — Implemented, Tested & Production Ready (291 Remaining Problems, Total = 406)

All 291 remaining curriculum problems across all 17 A2Z topics have been implemented via modular topic packs (`packages/algo-engine/src/algorithms/curriculum/pack1..pack5`) with deterministic execution traces, input validation, complexity analysis, C++17 & Python 3 implementations, and automated Vitest trace verification (`406 / 406` Production ready, `0` Planned).
