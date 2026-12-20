import type { SupportedLanguage } from '../executionProvider';
import type { CodeTracerAdapter, CustomTraceFrame } from './tracerAdapter';

export const TRACE_START_MARKER = '___ALGOVISION_TRACE_START___';
export const TRACE_END_MARKER = '___ALGOVISION_TRACE_END___';
export const MAX_CUSTOM_TRACE_STEPS = 200;

export class PythonTracerAdapter implements CodeTracerAdapter {
  public readonly language = 'python' as const;
  public readonly isSupported = true;
  public readonly limitations = [
    `Trace capture is capped at ${MAX_CUSTOM_TRACE_STEPS} line/call/return events.`,
    'Runs inside the isolated Judge0 Python sandbox (never on the API server).',
    'Local variables are serialized as safe string representations; large objects are truncated.',
    'C++ and Java custom-code tracing are not yet available (adapter architecture ready).',
  ];

  public instrumentSource(sourceCode: string): string {
    const encodedUserCode = Buffer.from(sourceCode, 'utf-8').toString('base64');
    return `import sys, json, base64

_USER_CODE = base64.b64decode("${encodedUserCode}").decode("utf-8")
_TRACE_FRAMES = []
_CALL_STACK = []
_MAX_STEPS = ${MAX_CUSTOM_TRACE_STEPS}
_TRUNCATED = False

def _safe_repr(v):
    try:
        r = repr(v)
        return r if len(r) <= 80 else r[:77] + "..."
    except Exception:
        return "<unprintable>"

def _tracer(frame, event, arg):
    global _TRUNCATED
    if frame.f_code.co_filename != "<user_code>":
        return _tracer
    if len(_TRACE_FRAMES) >= _MAX_STEPS:
        _TRUNCATED = True
        return None
    fn = frame.f_code.co_name
    if event == "call":
        _CALL_STACK.append(fn)
    loc = {}
    for k, v in frame.f_locals.items():
        if not k.startswith("_"):
            loc[str(k)] = _safe_repr(v)
    if event in ("call", "line", "return", "exception"):
        _TRACE_FRAMES.append({
            "stepIndex": len(_TRACE_FRAMES),
            "lineNumber": frame.f_lineno,
            "event": event,
            "functionName": fn,
            "variables": loc,
            "callStack": list(_CALL_STACK),
        })
    if event == "return" and _CALL_STACK:
        _CALL_STACK.pop()
    return _tracer

_ns = {"__name__": "__main__"}
_compiled = compile(_USER_CODE, "<user_code>", "exec")
sys.settrace(_tracer)
try:
    exec(_compiled, _ns)
finally:
    sys.settrace(None)
    print("${TRACE_START_MARKER}")
    print(json.dumps({"frames": _TRACE_FRAMES, "truncated": _TRUNCATED}))
    print("${TRACE_END_MARKER}")
`;
  }

  public parseTraceOutput(rawStdout: string): {
    userStdout: string;
    frames: CustomTraceFrame[];
    truncated: boolean;
  } {
    const startIdx = rawStdout.indexOf(TRACE_START_MARKER);
    const endIdx = rawStdout.indexOf(TRACE_END_MARKER);
    if (startIdx === -1 || endIdx === -1 || endIdx <= startIdx) {
      return { userStdout: rawStdout, frames: [], truncated: false };
    }

    const userStdout = rawStdout.slice(0, startIdx).trimEnd();
    const jsonRaw = rawStdout
      .slice(startIdx + TRACE_START_MARKER.length, endIdx)
      .trim();

    try {
      const parsed = JSON.parse(jsonRaw) as {
        frames?: CustomTraceFrame[];
        truncated?: boolean;
      };
      return {
        userStdout,
        frames: Array.isArray(parsed.frames) ? parsed.frames : [],
        truncated: Boolean(parsed.truncated),
      };
    } catch {
      return { userStdout, frames: [], truncated: false };
    }
  }
}

export class UnsupportedTracerAdapter implements CodeTracerAdapter {
  public readonly isSupported = false;
  public readonly limitations = [
    'Live custom-code line tracing is currently supported only for Python 3.',
    'All other supported languages execute cleanly in the isolated Judge0 sandbox (Run Code / Submit).',
  ];
  constructor(public readonly language: SupportedLanguage) {}

  public instrumentSource(sourceCode: string): string {
    return sourceCode;
  }

  public parseTraceOutput(rawStdout: string) {
    return { userStdout: rawStdout, frames: [], truncated: false };
  }
}

export function getTracerAdapter(language: SupportedLanguage): CodeTracerAdapter {
  if (language === 'python') return new PythonTracerAdapter();
  return new UnsupportedTracerAdapter(language);
}
