import { describe, expect, it } from 'vitest';
import { getAlgorithmById } from '@algovision/engine';
import {
  PROBLEM_SCENE_REGISTRY,
  hasCustomProblemScene,
  resolveProblemScene,
} from '../src/components/problem-scenes/ProblemSceneRegistry';
import { hasTraceDrivenScene } from '../src/components/visualizer/DryRunProblemScene';
import { SortingScene } from '../src/components/problem-scenes/SortingScene';
import { TreeScene } from '../src/components/problem-scenes/TreeScene';

describe('ProblemScene Registry & Flagship Scenes', () => {
  const FLAGSHIP_IDS = [
    'count-digits',
    'gcd-euclidean',
    'lcm-euclidean',
    'two-sum',
    'koko-eating-bananas',
    'aggressive-cows',
    'book-allocation',
    'shipping-capacity',
    'min-days-bouquets',
    'reverse-linked-list',
    'trapping-rainwater',
    'graph-bfs',
    'knapsack-01',
    'jump-game',
    'coin-change',
    'lcs',
    'n-queens',
  ];

  it('registers all 17 explicit ProblemScene components mapped to valid algorithms', () => {
    expect(Object.keys(PROBLEM_SCENE_REGISTRY).length).toBeGreaterThanOrEqual(17);
    for (const id of FLAGSHIP_IDS) {
      expect(hasCustomProblemScene(id)).toBe(true);
      const algo = getAlgorithmById(id);
      expect(algo, `Algorithm ${id} missing from engine registry`).toBeDefined();
      expect(algo!.approaches[0]!.generateTrace(algo!.defaultInput).frames.length).toBeGreaterThan(0);
    }
  });

  it('resolves sorting/tree topic scenes and trace-driven dry-run scenes', () => {
    const mergeSort = getAlgorithmById('merge-sort')!;
    const inorder = getAlgorithmById('bt-inorder-traversal')!;
    expect(resolveProblemScene(mergeSort)).toBe(SortingScene);
    expect(resolveProblemScene(inorder)).toBe(TreeScene);

    for (const id of [
      'count-digits',
      'gcd-euclidean',
      'koko-eating-bananas',
      'aggressive-cows',
      'book-allocation',
      'shipping-capacity',
      'min-days-bouquets',
      'n-queens',
      'knapsack-01',
    ]) {
      expect(hasTraceDrivenScene(id)).toBe(true);
    }
  });
});
