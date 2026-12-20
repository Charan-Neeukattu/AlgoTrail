import type { ProblemSignature } from '../types';

export const LINKED_LISTS_CONTRACTS: Record<string, ProblemSignature> = {
  'reverse-linked-list': {
    functionName: 'reverseList',
    params: [{ name: 'head', type: 'ListNode' }],
    returnType: 'ListNode',
    contractVersion: 2,
  },
  'middle-linked-list': {
    functionName: 'middleNode',
    params: [{ name: 'head', type: 'ListNode' }],
    returnType: 'int',
    contractVersion: 2,
  },
  'linked-list-cycle': {
    functionName: 'hasCycle',
    params: [{ name: 'head', type: 'CyclicListNode' }],
    returnType: 'bool',
    inputMode: 'cyclic-list',
    contractVersion: 2,
  },
  'merge-two-sorted-lists': {
    functionName: 'mergeTwoLists',
    params: [
      { name: 'list1', type: 'ListNode' },
      { name: 'list2', type: 'ListNode' },
    ],
    returnType: 'ListNode',
    contractVersion: 2,
  },
  'palindrome-linked-list': {
    functionName: 'isPalindrome',
    params: [{ name: 'head', type: 'ListNode' }],
    returnType: 'bool',
    contractVersion: 2,
  },
  'remove-nth-from-end': {
    functionName: 'removeNthFromEnd',
    params: [
      { name: 'head', type: 'ListNode' },
      { name: 'n', type: 'int' },
    ],
    returnType: 'ListNode',
    contractVersion: 2,
  },
  'cycle-entry-point': {
    functionName: 'detectCycleEntry',
    params: [{ name: 'head', type: 'CyclicListNode' }],
    returnType: 'int',
    inputMode: 'cyclic-list',
    contractVersion: 2,
  },
  'odd-even-linked-list': {
    functionName: 'oddEvenList',
    params: [{ name: 'head', type: 'ListNode' }],
    returnType: 'ListNode',
    contractVersion: 2,
  },
  'intersection-two-lists': {
    functionName: 'getIntersectionNode',
    params: [
      { name: 'headA', type: 'ListNode' },
      { name: 'headB', type: 'ListNode' },
    ],
    returnType: 'ListNode',
    inputMode: 'intersecting-lists',
    contractVersion: 2,
  },
  'rotate-linked-list': {
    functionName: 'rotateRight',
    params: [
      { name: 'head', type: 'ListNode' },
      { name: 'k', type: 'int' },
    ],
    returnType: 'ListNode',
    contractVersion: 2,
  },
  'sll-insert-delete': {
    functionName: 'processLinkedList',
    params: [{ name: 'head', type: 'ListNode' }],
    returnType: 'ListNode',
    contractVersion: 2,
  },
  'sll-length-search': {
    functionName: 'getLength',
    params: [{ name: 'head', type: 'ListNode' }],
    returnType: 'int',
    contractVersion: 2,
  },
  'dll-insert-delete': {
    functionName: 'reverseDLL',
    params: [{ name: 'head', type: 'DListNode' }],
    returnType: 'DListNode',
    contractVersion: 2,
  },
  'delete-node-no-head': {
    functionName: 'deleteNode',
    params: [{ name: 'head', type: 'ListNode' }],
    returnType: 'ListNode',
    contractVersion: 2,
  },
  'length-of-loop': {
    functionName: 'countNodesInLoop',
    params: [{ name: 'head', type: 'CyclicListNode' }],
    returnType: 'int',
    inputMode: 'cyclic-list',
    contractVersion: 2,
  },
  'delete-middle-node': {
    functionName: 'deleteMiddle',
    params: [{ name: 'head', type: 'ListNode' }],
    returnType: 'ListNode',
    contractVersion: 2,
  },
  'sort-linked-list': {
    functionName: 'sortList',
    params: [{ name: 'head', type: 'ListNode' }],
    returnType: 'ListNode',
    contractVersion: 2,
  },
  'sort-012-linked-list': {
    functionName: 'segregateZeroOneTwo',
    params: [{ name: 'head', type: 'ListNode' }],
    returnType: 'ListNode',
    contractVersion: 2,
  },
  'add-two-numbers-ll': {
    functionName: 'addTwoNumbers',
    params: [
      { name: 'l1', type: 'ListNode' },
      { name: 'l2', type: 'ListNode' },
    ],
    returnType: 'ListNode',
    contractVersion: 2,
  },
  'add-one-linked-list': {
    functionName: 'addOne',
    params: [{ name: 'head', type: 'ListNode' }],
    returnType: 'ListNode',
    contractVersion: 2,
  },
  'reverse-nodes-k-group': {
    functionName: 'reverseKGroup',
    params: [
      { name: 'head', type: 'ListNode' },
      { name: 'k', type: 'int' },
    ],
    returnType: 'ListNode',
    contractVersion: 2,
  },
  'flatten-linked-list': {
    functionName: 'flattenList',
    params: [{ name: 'head', type: 'ListNode' }],
    returnType: 'ListNode',
    contractVersion: 2,
  },
  'clone-random-pointer': {
    functionName: 'copyRandomList',
    params: [{ name: 'head', type: 'RandomNode' }],
    returnType: 'RandomNode',
    contractVersion: 2,
  },
  'dll-pairs-with-sum': {
    functionName: 'countPairsWithSum',
    params: [
      { name: 'head', type: 'DListNode' },
      { name: 'target', type: 'int' },
    ],
    returnType: 'int',
    contractVersion: 2,
  },
};
