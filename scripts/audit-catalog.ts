import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  ALGORITHM_CATALOG,
  CURRICULUM_SPECS,
  normalizeTrace,
} from '../packages/algo-engine/src';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

const CUSTOM_SCENE_IDS = new Set([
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
]);

export type VerificationStatus =
  | 'fully_verified'
  | 'partially_supported'
  | 'under_development';

export interface ProblemManifestEntry {
  id: string;
  title: string;
  topic: string;
  difficulty: string;
  publicationStatus: string;
  verificationStatus: VerificationStatus;
  referenceImplementationStatus: 'verified_cpp_python' | 'cpp_only' | 'missing_or_stub';
  traceCorrectnessStatus: 'multi_step_synced' | 'multi_step_no_line_sync' | 'two_frame_stub' | 'error';
  visualizationQualityStatus: 'custom_scene' | 'topic_specialized' | 'generic_renderer';
  starterCodeStatus: 'problem_specific' | 'generic_array_signature';
  testCaseStatus: 'multi_case' | 'single_case' | 'missing';
  supportedLanguages: string[];
  traceFrameCount: number;
  hasExplicitLineNumbers: boolean;
  examplesCount: number;
  issues: string[];
}

function runAudit() {
  const algoMap = new Map(ALGORITHM_CATALOG.map((a) => [a.id, a]));
  const seenIds = new Set<string>();
  const duplicateIds: string[] = [];
  for (const s of CURRICULUM_SPECS) {
    if (seenIds.has(s.id)) duplicateIds.push(s.id);
    seenIds.add(s.id);
  }

  const entries: ProblemManifestEntry[] = [];

  for (const spec of CURRICULUM_SPECS) {
    const algo = algoMap.get(spec.id);
    const issues: string[] = [];

    if (!algo) {
      entries.push({
        id: spec.id,
        title: spec.title,
        topic: spec.topic,
        difficulty: spec.difficulty,
        publicationStatus: 'Planned',
        verificationStatus: 'under_development',
        referenceImplementationStatus: 'missing_or_stub',
        traceCorrectnessStatus: 'error',
        visualizationQualityStatus: 'generic_renderer',
        starterCodeStatus: 'generic_array_signature',
        testCaseStatus: 'missing',
        supportedLanguages: [],
        traceFrameCount: 0,
        hasExplicitLineNumbers: false,
        examplesCount: 0,
        issues: ['Missing AlgorithmDefinition in ALGORITHM_CATALOG'],
      });
      continue;
    }

    const isPublished =
      algo.publicationStatus === 'Published' || algo.catalogStatus === 'Production ready';

    // Reference implementations
    const hasCpp = Boolean(algo.verifiedSolutions.cpp && algo.verifiedSolutions.cpp.trim().length > 20);
    const hasPy = Boolean(algo.verifiedSolutions.python && algo.verifiedSolutions.python.trim().length > 15);
    const hasJava = Boolean(algo.verifiedSolutions.java && algo.verifiedSolutions.java.trim().length > 20);
    const supportedLanguages: string[] = [];
    if (hasCpp) supportedLanguages.push('cpp');
    if (hasPy) supportedLanguages.push('python');
    if (hasJava) supportedLanguages.push('java');

    const referenceImplementationStatus =
      hasCpp && hasPy ? 'verified_cpp_python' : hasCpp ? 'cpp_only' : 'missing_or_stub';
    if (referenceImplementationStatus !== 'verified_cpp_python') {
      issues.push('Missing verified C++ and/or Python reference implementation');
    }

    // Trace inspection
    let traceFrameCount = 0;
    let hasExplicitLineNumbers = false;
    let traceCorrectnessStatus: ProblemManifestEntry['traceCorrectnessStatus'] = 'error';
    try {
      const approach = algo.approaches[0]!;
      const trace = normalizeTrace(approach.generateTrace(algo.defaultInput), algo.prerequisites);
      traceFrameCount = trace.frames.length;
      const cppLines = algo.verifiedSolutions.cpp?.split('\n').length ?? 0;
      const pyLines = algo.verifiedSolutions.python?.split('\n').length ?? 0;

      hasExplicitLineNumbers = trace.frames.every(
        (f) =>
          f.lineNumbers?.cpp !== undefined &&
          f.lineNumbers.cpp >= 1 &&
          f.lineNumbers.cpp <= cppLines &&
          f.lineNumbers?.python !== undefined &&
          f.lineNumbers.python >= 1 &&
          f.lineNumbers.python <= pyLines
      );

      if (traceFrameCount <= 2) {
        traceCorrectnessStatus = 'two_frame_stub';
        issues.push(`Trace has only ${traceFrameCount} frames (lacks intermediate execution steps)`);
      } else if (!hasExplicitLineNumbers) {
        traceCorrectnessStatus = 'multi_step_no_line_sync';
        issues.push('Missing explicit per-frame C++/Python lineNumbers synchronization');
      } else {
        traceCorrectnessStatus = 'multi_step_synced';
      }
    } catch (err) {
      traceCorrectnessStatus = 'error';
      issues.push(`Trace generation failed: ${err instanceof Error ? err.message : String(err)}`);
    }

    // Visualization quality
    const visualizationQualityStatus = CUSTOM_SCENE_IDS.has(algo.id)
      ? 'custom_scene'
      : algo.topic === 'sorting' || algo.topic === 'trees-bst' || algo.visualizerKind === 'tree'
        ? 'topic_specialized'
        : 'generic_renderer';

    // Starter code check
    const isScalarOrNonArray = algo.inputFields.every((f) => f.type !== 'number-array');
    const usesGenericVectorSignature =
      isScalarOrNonArray && algo.starterCode.cpp.includes('vector<int>& nums');
    const starterCodeStatus = usesGenericVectorSignature
      ? 'generic_array_signature'
      : 'problem_specific';
    if (usesGenericVectorSignature) {
      issues.push('Starter code uses generic vector<int>& nums signature for a scalar/non-array problem');
    }

    // Test cases & examples
    const tcCount = algo.sampleTestCases?.length ?? 0;
    const testCaseStatus =
      tcCount >= 2 ? 'multi_case' : tcCount === 1 ? 'single_case' : 'missing';
    if (tcCount < 2) {
      issues.push(`Only ${tcCount} sample test case(s); needs >= 2`);
    }

    const examplesCount = algo.examples?.length ?? 0;
    if (examplesCount < 2) {
      issues.push(`Only ${examplesCount} example(s); needs >= 2`);
    }

    if (
      algo.inputFormat.includes('Planned') ||
      algo.inputFormat === 'Integer array or parameters.' ||
      algo.outputFormat.includes('Planned')
    ) {
      issues.push('Generic or planned input/output format');
    }

    const verificationStatus: VerificationStatus = !isPublished
      ? 'under_development'
      : referenceImplementationStatus === 'verified_cpp_python' &&
          traceCorrectnessStatus === 'multi_step_synced' &&
          starterCodeStatus === 'problem_specific' &&
          testCaseStatus === 'multi_case' &&
          examplesCount >= 2
        ? 'fully_verified'
        : 'partially_supported';

    entries.push({
      id: algo.id,
      title: algo.title,
      topic: spec.topic,
      difficulty: algo.difficulty,
      publicationStatus: isPublished ? 'Published' : 'Planned',
      verificationStatus,
      referenceImplementationStatus,
      traceCorrectnessStatus,
      visualizationQualityStatus,
      starterCodeStatus,
      testCaseStatus,
      supportedLanguages,
      traceFrameCount,
      hasExplicitLineNumbers,
      examplesCount,
      issues,
    });
  }

  const summary = {
    auditedAt: new Date().toISOString(),
    totalCatalog: entries.length,
    duplicateIds,
    fullyVerified: entries.filter((e) => e.verificationStatus === 'fully_verified').length,
    partiallySupported: entries.filter((e) => e.verificationStatus === 'partially_supported').length,
    underDevelopment: entries.filter((e) => e.verificationStatus === 'under_development').length,
    publishedCount: entries.filter((e) => e.publicationStatus === 'Published').length,
    plannedCount: entries.filter((e) => e.publicationStatus === 'Planned').length,
    byTopic: Array.from(new Set(entries.map((e) => e.topic))).map((topic) => {
      const rows = entries.filter((e) => e.topic === topic);
      return {
        topic,
        total: rows.length,
        fullyVerified: rows.filter((r) => r.verificationStatus === 'fully_verified').length,
        partiallySupported: rows.filter((r) => r.verificationStatus === 'partially_supported').length,
        underDevelopment: rows.filter((r) => r.verificationStatus === 'under_development').length,
      };
    }),
  };

  const manifest = { summary, entries };
  fs.writeFileSync(path.join(rootDir, 'verification-manifest.json'), JSON.stringify(manifest, null, 2));
  fs.writeFileSync(
    path.join(rootDir, 'packages/algo-engine/src/verificationManifest.json'),
    JSON.stringify(manifest, null, 2)
  );

  console.log('Audit Summary:', JSON.stringify(summary, null, 2));
}

runAudit();
