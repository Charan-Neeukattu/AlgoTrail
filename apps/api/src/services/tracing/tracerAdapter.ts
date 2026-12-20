import type { SupportedLanguage } from '../executionProvider';

export interface CustomTraceFrame {
  stepIndex: number;
  lineNumber: number;
  event: 'call' | 'line' | 'return' | 'exception';
  functionName: string;
  variables: Record<string, string>;
  callStack: string[];
}

export interface CustomTraceResult {
  supported: boolean;
  language: SupportedLanguage;
  frames: CustomTraceFrame[];
  truncated: boolean;
  limitations: string[];
  unsupportedReason?: string;
}

export interface CodeTracerAdapter {
  readonly language: SupportedLanguage;
  readonly isSupported: boolean;
  readonly limitations: string[];
  instrumentSource(sourceCode: string): string;
  parseTraceOutput(rawStdout: string): {
    userStdout: string;
    frames: CustomTraceFrame[];
    truncated: boolean;
  };
}
