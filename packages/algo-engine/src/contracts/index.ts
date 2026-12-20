import type { AlgorithmDefinition, ProblemSignature } from '../types';
import { LINKED_LISTS_CONTRACTS } from './linkedListsContracts';
import { TREES_BST_CONTRACTS } from './treesBstContracts';
import { GRAPHS_CONTRACTS } from './graphsContracts';
import { MATH_BITS_CONTRACTS } from './mathBitsContracts';
import { ARRAYS_SORTING_BS_CONTRACTS } from './arraysSortingBsContracts';
import { STRINGS_REC_CONTRACTS } from './stringsRecContracts';
import { STACKS_SW_HEAPS_GREEDY_CONTRACTS } from './stacksSwHeapsGreedyContracts';
import { DP_ADV_DS_CONTRACTS } from './dpAdvDsContracts';

export const ALL_PROBLEM_CONTRACTS: Record<string, ProblemSignature> = {
  ...MATH_BITS_CONTRACTS,
  ...ARRAYS_SORTING_BS_CONTRACTS,
  ...STRINGS_REC_CONTRACTS,
  ...LINKED_LISTS_CONTRACTS,
  ...STACKS_SW_HEAPS_GREEDY_CONTRACTS,
  ...TREES_BST_CONTRACTS,
  ...GRAPHS_CONTRACTS,
  ...DP_ADV_DS_CONTRACTS,
};

export interface ContractValidationResult {
  totalProblems: number;
  explicitContracts: number;
  missingIds: string[];
  invalidIds: Array<{ id: string; reason: string }>;
}

export function validateProblemContracts(
  catalog: AlgorithmDefinition[]
): ContractValidationResult {
  const missingIds: string[] = [];
  const invalidIds: Array<{ id: string; reason: string }> = [];

  for (const algo of catalog) {
    const sig = algo.signature ?? ALL_PROBLEM_CONTRACTS[algo.id];
    if (!sig) {
      missingIds.push(algo.id);
      continue;
    }
    if (!sig.functionName || !/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(sig.functionName)) {
      invalidIds.push({ id: algo.id, reason: `Invalid functionName: ${sig.functionName}` });
    }
    if (sig.returnType === 'void' && sig.inPlaceParamIndex !== undefined) {
      if (sig.inPlaceParamIndex < 0 || sig.inPlaceParamIndex >= sig.params.length) {
        invalidIds.push({ id: algo.id, reason: 'inPlaceParamIndex out of bounds' });
      }
    }
    if (algo.topic === 'linked-lists') {
      const usesNode =
        sig.params.some((p) =>
          ['ListNode', 'CyclicListNode', 'DListNode', 'RandomNode'].includes(p.type)
        ) ||
        ['ListNode', 'CyclicListNode', 'DListNode', 'RandomNode'].includes(sig.returnType);
      if (!usesNode) {
        invalidIds.push({ id: algo.id, reason: 'Linked list problem does not use a Node/ListNode type' });
      }
    }
  }

  return {
    totalProblems: catalog.length,
    explicitContracts: catalog.length - missingIds.length,
    missingIds,
    invalidIds,
  };
}

export {
  LINKED_LISTS_CONTRACTS,
  TREES_BST_CONTRACTS,
  GRAPHS_CONTRACTS,
  MATH_BITS_CONTRACTS,
  ARRAYS_SORTING_BS_CONTRACTS,
  STRINGS_REC_CONTRACTS,
  STACKS_SW_HEAPS_GREEDY_CONTRACTS,
  DP_ADV_DS_CONTRACTS,
};
