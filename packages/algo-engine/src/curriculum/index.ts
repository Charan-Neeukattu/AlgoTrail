import { ALGORITHM_CATALOG } from '../registry';
import type {
  AlgorithmDefinition,
  CurriculumProblemEntry,
  CurriculumProblemSpec,
  CurriculumTopicId,
  CurriculumTopicMeta,
} from '../types';
import { CURRICULUM_PART_1 } from './part1';
import { CURRICULUM_PART_2 } from './part2';
import { CURRICULUM_PART_3 } from './part3';
import { CURRICULUM_TOPICS } from './topics';
import verificationManifestJson from '../verificationManifest.json';

export { CURRICULUM_TOPICS };
export const VERIFICATION_MANIFEST = verificationManifestJson;

export function getVerificationStats() {
  return {
    totalCatalog: verificationManifestJson.summary.totalCatalog,
    fullyVerified: verificationManifestJson.summary.fullyVerified,
    partiallySupported: verificationManifestJson.summary.partiallySupported,
    underDevelopment: verificationManifestJson.summary.underDevelopment,
  };
}

export const CURRICULUM_SPECS: CurriculumProblemSpec[] = [
  ...CURRICULUM_PART_1,
  ...CURRICULUM_PART_2,
  ...CURRICULUM_PART_3,
];

function buildAlgorithmIndex(): Map<string, AlgorithmDefinition<unknown>> {
  const map = new Map<string, AlgorithmDefinition<unknown>>();
  for (const algo of ALGORITHM_CATALOG) {
    map.set(algo.id, algo as AlgorithmDefinition<unknown>);
  }
  return map;
}

/**
 * Derives the live curriculum manifest by joining static curriculum specs
 * with verified implementations in `ALGORITHM_CATALOG`.
 */
export function getCurriculumProblems(): CurriculumProblemEntry[] {
  const algoMap = buildAlgorithmIndex();
  return CURRICULUM_SPECS.map((spec) => {
    const algo = algoMap.get(spec.id);
    const publicationStatus =
      algo?.publicationStatus ??
      (algo?.catalogStatus === 'Production ready' ? 'Published' : 'Planned');
    const isPublished = Boolean(algo && publicationStatus === 'Published');
    const capabilities = algo?.capabilities ?? {
      referenceCode: Boolean(algo?.verifiedSolutions?.cpp),
      visualization: Boolean(algo && algo.approaches.length > 0),
      educationalContent: Boolean(algo && algo.inputFormat !== 'Integer array or parameters.'),
      executionTested: isPublished,
    };
    return {
      ...spec,
      status: isPublished ? 'published' : 'planned',
      publicationStatus,
      capabilities,
      hasVisualizer: isPublished,
      algorithm: isPublished ? algo : undefined,
    };
  });
}

export interface CurriculumTopicGroup {
  meta: CurriculumTopicMeta;
  totalCount: number;
  publishedCount: number;
  plannedCount: number;
  problems: CurriculumProblemEntry[];
}

export function getCurriculumRoadmap(): CurriculumTopicGroup[] {
  const all = getCurriculumProblems();
  const byTopic = new Map<CurriculumTopicId, CurriculumProblemEntry[]>();

  for (const topic of CURRICULUM_TOPICS) {
    byTopic.set(topic.id, []);
  }
  for (const entry of all) {
    byTopic.get(entry.topic)?.push(entry);
  }

  return CURRICULUM_TOPICS.map((meta) => {
    const problems = byTopic.get(meta.id) ?? [];
    const publishedCount = problems.filter((p) => p.status === 'published').length;
    return {
      meta,
      totalCount: problems.length,
      publishedCount,
      plannedCount: problems.length - publishedCount,
      problems,
    };
  });
}

export function getCurriculumStats() {
  const all = getCurriculumProblems();
  const published = all.filter((p) => p.status === 'published').length;
  const ver = getVerificationStats();
  return {
    totalTopics: CURRICULUM_TOPICS.length,
    totalProblems: all.length,
    publishedProblems: published,
    plannedProblems: all.length - published,
    fullyVerified: ver.fullyVerified,
    partiallySupported: ver.partiallySupported,
    underDevelopment: ver.underDevelopment,
  };
}
