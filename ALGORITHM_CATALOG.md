# AlgoVision AI — Algorithm & Problem Catalog

All problem statements, examples, and explanations in AlgoVision AI are **originally authored** for educational clarity (no proprietary third-party problem text).

---

## 1. Baseline Migration (Preserved from `dp-visualizer`)

| ID | Title | Topic | Visualizer | Approaches | Complexity (Optimal) | Target Phase |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `fibonacci` | Fibonacci Sequence | Dynamic Programming (1D) | `grid1d` + `tree` | Recursion, Memoization, Tabulation, Space-Optimized | Time $O(n)$, Space $O(1)$ | Phase 1 |
| `knapsack-01` | 0/1 Knapsack | Dynamic Programming (2D) | `grid2d` | Recursion, 2D Tabulation + Item Backtracking, 1D Space-Optimized | Time $O(n \cdot W)$, Space $O(W)$ | Phase 1 |
| `lcs` | Longest Common Subsequence | Dynamic Programming (2D) | `grid2d` | Recursion, 2D Tabulation + String Reconstruction | Time $O(n \cdot m)$, Space $O(n \cdot m)$ | Phase 1 |

---

## 2. Expanded DSA Catalog (Phase 2+)

### 2.1 Dynamic Programming
| ID | Title | Difficulty | Visualizer | Approaches | Optimal Complexity |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `climbing-stairs` | Climbing Stairs | Easy | `grid1d` | Memoization, Tabulation, Two Variables | Time $O(n)$, Space $O(1)$ |
| `house-robber` | Non-Adjacent House Sum | Medium | `grid1d` | Memoization, Tabulation, Rolling Variables | Time $O(n)$, Space $O(1)$ |
| `coin-change` | Minimum Coins for Target | Medium | `grid1d` | Top-Down Memo, Bottom-Up Tabulation | Time $O(n \cdot A)$, Space $O(A)$ |
| `edit-distance` | Minimum Edit Distance | Hard | `grid2d` | Memoization, 2D Tabulation + Operation Trace | Time $O(n \cdot m)$, Space $O(n \cdot m)$ |
| `lis` | Longest Increasing Subsequence | Medium | `grid1d` + `array` | $O(n^2)$ DP, $O(n \log n)$ Patience + Binary Search | Time $O(n \log n)$, Space $O(n)$ |

### 2.2 Arrays, Two Pointers & Sliding Window
| ID | Title | Difficulty | Visualizer | Approaches | Optimal Complexity |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `binary-search` | Binary Search | Easy | `array` | Iterative, Recursive | Time $O(\log n)$, Space $O(1)$ |
| `two-sum-sorted` | Pair Sum in Sorted Array | Easy | `array` | Brute Force, Two Pointers | Time $O(n)$, Space $O(1)$ |
| `kadane-max-subarray` | Maximum Subarray Sum | Medium | `array` | Brute Force, Kadane's Algorithm | Time $O(n)$, Space $O(1)$ |
| `longest-unique-substring` | Longest Unique Substring | Medium | `array` | Brute Force, Sliding Window + Map | Time $O(n)$, Space $O(\min(n, \Sigma))$ |

### 2.3 Sorting & Divide-and-Conquer
| ID | Title | Difficulty | Visualizer | Approaches | Optimal Complexity |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `merge-sort` | Merge Sort | Medium | `array` + `tree` | Top-Down Divide & Conquer | Time $O(n \log n)$, Space $O(n)$ |
| `quick-sort` | Quick Sort | Medium | `array` | Lomuto Partition, Hoare Partition | Time $O(n \log n)$ avg, Space $O(\log n)$ |

### 2.4 Linked Lists, Stacks & Queues
| ID | Title | Difficulty | Visualizer | Approaches | Optimal Complexity |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `reverse-linked-list` | Reverse Singly Linked List | Easy | `linked-list` | Iterative 3-Pointer, Recursive | Time $O(n)$, Space $O(1)$ |
| `linked-list-cycle` | Linked List Cycle Detection | Easy | `linked-list` | Hash Set, Floyd's Tortoise & Hare | Time $O(n)$, Space $O(1)$ |
| `valid-parentheses` | Balanced Brackets | Easy | `stack-queue` | Stack Matching | Time $O(n)$, Space $O(n)$ |
| `next-greater-element` | Next Greater Element | Medium | `array` + `stack-queue` | Brute Force, Monotonic Stack | Time $O(n)$, Space $O(n)$ |

### 2.5 Trees & Graphs
| ID | Title | Difficulty | Visualizer | Approaches | Optimal Complexity |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `bt-traversals` | Binary Tree Traversals | Easy | `tree` | Inorder, Preorder, Postorder, Level-Order BFS | Time $O(n)$, Space $O(h)$ |
| `validate-bst` | Validate Binary Search Tree | Medium | `tree` | Min/Max Bounds DFS, Inorder Check | Time $O(n)$, Space $O(h)$ |
| `graph-bfs-dfs` | Graph BFS & DFS | Easy | `graph` | Queue BFS, Recursive/Stack DFS | Time $O(V + E)$, Space $O(V)$ |
| `dijkstra` | Dijkstra's Shortest Path | Medium | `graph` | Priority Queue Relaxation + Path Trace | Time $O((V + E) \log V)$, Space $O(V)$ |
| `topological-sort` | Topological Ordering | Medium | `graph` | Kahn's BFS (In-degree), DFS Post-order | Time $O(V + E)$, Space $O(V)$ |
