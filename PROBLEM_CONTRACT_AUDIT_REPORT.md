# Problem Contract Audit Report (Prompt 11)

## Executive Summary

- **Total Problems Audited:** `407` across all `15` topic groups (`17` curriculum categories)
- **Previous State:** Only `42` problems had explicit `ProblemSignature` contracts; `365` problems relied on fallback inference (`inferParams` / `inferReturnType`), causing data-structure problems (e.g., `19` of `24` linked-list problems, multi-parameter tree problems, matrices, and string problems) to generate incorrect `vector<int>& nums` signatures.
- **Current State:** **All `407` problems** now have explicit, strongly typed contracts in `packages/algo-engine/src/contracts/` validated by `validateProblemContracts(ALGORITHM_CATALOG)`.
- **Final Readiness Verdict:** **READY FOR DEPLOYMENT** (push updated `packages/`, `apps/` changes to GitHub to trigger Netlify & Render redeploys).

---

## Key Corrections Summary

1. **Centralized 407-Problem Contract Registry (`packages/algo-engine/src/contracts/`)**
   - `mathBitsContracts.ts` (`40` problems)
   - `arraysSortingBsContracts.ts` (`83` problems)
   - `stringsRecContracts.ts` (`44` problems)
   - `linkedListsContracts.ts` (`24` problems)
   - `stacksSwHeapsGreedyContracts.ts` (`74` problems)
   - `treesBstContracts.ts` (`44` problems)
   - `graphsContracts.ts` (`36` problems)
   - `dpAdvDsContracts.ts` (`62` problems)
   - Removed duplicate legacy entries in `packages/algo-engine/src/signatures.ts` that previously shadowed updated contracts (such as `linked-list-cycle`).

2. **Data Structure Contracts & Automatic Input/Output Marshalling (`types.ts`, `signatures.ts`, `harness.ts`)**
   - **Singly Linked Lists (`ListNode`)**: All singly linked list problems (including `sll-length-search` -> `int getLength(ListNode* head)`) generate `ListNode` definitions and deserialize/serialize linked lists automatically.
   - **Cyclic Linked Lists (`CyclicListNode`)**: Builds real cyclic `ListNode*` structures from `(values, pos)` or `n=..., cyclePos=...` without exposing `pos` to student code, with cycle-safe printing (`visited` set + max 1000 nodes).
   - **Intersecting Linked Lists (`inputMode: 'intersecting-lists'`)**: Builds `headA` and `headB` sharing the exact `common` tail nodes in memory (`intersection-two-lists`).
   - **Doubly Linked Lists (`DListNode`)**: Generates `Node` with `prev` and `next` pointers (`dll-insert-delete`, `dll-pairs-with-sum`).
   - **Random Pointer Lists (`RandomNode`)**: Generates `Node` with `next` and `random` pointers (`clone-random-pointer`).
   - **Binary Trees & BSTs (`TreeNode`)**: Level-order BFS deserialization supporting `null` / `None` / `-999` tokens and level-order tree output serialization (`bt-invert-mirror`, `bst-insert-node`, `bst-delete-node`, `bt-build-preorder-inorder`, etc.).
   - **In-Place (`void`) Modifications**: `inPlaceParamIndex` executes the `void` method and serializes the mutated parameter (`move-zeros-end`, `rotate-array`, `dutch-national-flag`, `set-matrix-zeroes`, `bst-recover-swapped`, etc.).
   - **Output Comparators**: `exact`, `float-1e-4`, `unordered-int-array`, `unordered-nested-int-array`, `unordered-string-array`.

3. **Problem Title & Description Mismatches Fixed (`packages/algo-engine/src/curriculum/part2.ts`)**
   - `sll-length-search`: Renamed `"Linked List Length & Search"` → `"Length of a Singly Linked List"` (updated description to match length-only task and tests; preserved `id` and `slug`).
   - `dll-insert-delete`: Renamed `"Doubly Linked List Operations"` → `"Reverse a Doubly Linked List"` (matching `reverseDLL` task; preserved `id` and `slug`).
   - `check-kth-bit-set`: Renamed `"Check, Set, Clear & Toggle Kth Bit"` → `"Check if Kth Bit is Set"` (preserving `id` and `slug`).

4. **Safe Saved Code Draft Migration (`signatures.ts`, `MonacoPlayground.tsx`)**
   - Added `detectDraftCompatibility(algo, lang, savedCode)`:
     - Untouched legacy starter templates are automatically upgraded to the new signature.
     - User-edited drafts with outdated signatures are preserved intact with an inline banner and an **"Update to New Template"** button.
   - Preserves all existing user solved statuses, bookmarks, heatmaps, and submission history.

---

## Verification Results

### Automated Checks (C++, Python, Java)
- **`npm run typecheck`**: Passed across `@algovision/engine`, `@algovision/api`, and `@algovision/web`.
- **`npm test`**:
  - `@algovision/engine`: `5` test files, `38` tests passed (includes `validateProblemContracts` for all `407` problems, `detectDraftCompatibility`, and real `g++` / `python` / `javac` harnessed execution for `sll-length-search`, `reverse-linked-list`, `linked-list-cycle`, `intersection-two-lists`, `dll-insert-delete`, `bt-max-depth`, `bt-invert-mirror`, `move-zeros-end`, plus negative Wrong Answer rejection).
  - `@algovision/api`: `5` test files, `19` tests passed.
  - `@algovision/web`: `3` test files, `9` tests passed.
- **`npm run build`**: Production build succeeded across all `3` workspaces.

### Live Browser End-to-End Verification (`http://127.0.0.1:5173` + `http://localhost:5000/api`)
- **`/workspace/sll-length-search`**:
  - Confirmed title displays **"Length of a Singly Linked List"**.
  - Confirmed C++ (`int getLength(ListNode* head)`), Python (`def getLength(self, head: Optional[ListNode]) -> int:`), and Java (`public int getLength(ListNode head)`) starter templates.
  - Executed real C++ `ListNode*` solution via **Run Code** (`Accepted`, `18 ms`, stdout `4`) and **Submit** (`Accepted (2/2)`), and verified **Reset**.
- **`/workspace/reverse-linked-list`**: Confirmed `ListNode* reverseList(ListNode* head)`.
- **`/workspace/bt-max-depth`**: Confirmed `struct TreeNode` and `int maxDepth(TreeNode* root)`.
- Fixed `-Wmisleading-indentation` C++ compiler warning in `harness.ts` `__printList`/`__printDList`/`__printRandomList` after browser QA.

---

## Modified Files

- `packages/algo-engine/src/types.ts`
- `packages/algo-engine/src/index.ts`
- `packages/algo-engine/src/signatures.ts`
- `packages/algo-engine/src/harness.ts`
- `packages/algo-engine/src/curriculum/part2.ts`
- `packages/algo-engine/src/contracts/index.ts`
- `packages/algo-engine/src/contracts/mathBitsContracts.ts`
- `packages/algo-engine/src/contracts/arraysSortingBsContracts.ts`
- `packages/algo-engine/src/contracts/stringsRecContracts.ts`
- `packages/algo-engine/src/contracts/linkedListsContracts.ts`
- `packages/algo-engine/src/contracts/stacksSwHeapsGreedyContracts.ts`
- `packages/algo-engine/src/contracts/treesBstContracts.ts`
- `packages/algo-engine/src/contracts/graphsContracts.ts`
- `packages/algo-engine/src/contracts/dpAdvDsContracts.ts`
- `packages/algo-engine/tests/contracts.test.ts`
- `apps/web/src/components/playground/MonacoPlayground.tsx`
- `PROBLEM_CONTRACT_AUDIT_REPORT.md`

---

## Database Migration & Redeployment

- **Database Migration:** None required. Problem IDs (`id` and `slug`), user progress, bookmarks, heatmaps, and submission histories are preserved unchanged. Client-side drafts are migrated safely at load time.
- **Redeployment:** Commit and push your changes to GitHub (`git add .`, `git commit -m "feat(contracts): audit and fix all 407 problem contracts and DS harnesses"`, `git push`) so Render (`algotrail-api`) and Netlify (`algotrail-dsa`) redeploy with the updated `@algovision/engine` contracts and `MonacoPlayground` draft migration.
