import React from 'react';
import type { AlgorithmDefinition } from '@algovision/engine';
import type { ProblemSceneProps } from './types';
import { KokoScene } from './KokoScene';
import { AggressiveCowsScene } from './AggressiveCowsScene';
import { BookAllocationScene } from './BookAllocationScene';
import { ShippingCapacityScene } from './ShippingCapacityScene';
import { BouquetsScene } from './BouquetsScene';
import { TrappingRainwaterScene } from './TrappingRainwaterScene';
import { KnapsackScene } from './KnapsackScene';
import { JumpGameScene } from './JumpGameScene';
import { CoinChangeScene } from './CoinChangeScene';
import { LcsScene } from './LcsScene';
import { GcdScene } from './GcdScene';
import { TwoSumScene } from './TwoSumScene';
import { ReverseLinkedListScene } from './ReverseLinkedListScene';
import { BfsGraphScene } from './BfsGraphScene';
import { CountDigitsScene } from './CountDigitsScene';
import { NQueensScene } from './NQueensScene';
import { SortingScene } from './SortingScene';
import { TreeScene } from './TreeScene';
import { DefaultDiagramScene } from './DefaultDiagramScene';

export const PROBLEM_SCENE_REGISTRY: Record<string, React.ComponentType<ProblemSceneProps>> = {
  'count-digits': CountDigitsScene,
  'gcd-euclidean': GcdScene,
  'lcm-euclidean': GcdScene,
  'two-sum': TwoSumScene,
  'koko-eating-bananas': KokoScene,
  'aggressive-cows': AggressiveCowsScene,
  'book-allocation': BookAllocationScene,
  'shipping-capacity': ShippingCapacityScene,
  'min-days-bouquets': BouquetsScene,
  'reverse-linked-list': ReverseLinkedListScene,
  'trapping-rainwater': TrappingRainwaterScene,
  'graph-bfs': BfsGraphScene,
  'knapsack-01': KnapsackScene,
  'jump-game': JumpGameScene,
  'coin-change': CoinChangeScene,
  lcs: LcsScene,
  'n-queens': NQueensScene,
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function resolveProblemScene(algorithm: AlgorithmDefinition<any>): React.ComponentType<ProblemSceneProps> {
  const exact = PROBLEM_SCENE_REGISTRY[algorithm.id];
  if (exact) return exact;
  if (algorithm.topic === 'sorting') return SortingScene;
  if (algorithm.topic === 'trees-bst' || algorithm.visualizerKind === 'tree') return TreeScene;
  return DefaultDiagramScene;
}

export function hasCustomProblemScene(algorithmId: string): boolean {
  return Boolean(PROBLEM_SCENE_REGISTRY[algorithmId]);
}

export function ProblemSceneHost(props: ProblemSceneProps) {
  const SceneComponent = resolveProblemScene(props.algorithm);
  return <SceneComponent {...props} />;
}
