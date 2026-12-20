import type { PlaygroundLang } from '@/services/executeApi';

export interface FormatResult {
  ok: boolean;
  formatted?: string;
  error?: string;
}

const FORMAT_SUPPORTED_LANGS = new Set<PlaygroundLang>([
  'cpp',
  'c',
  'java',
  'python',
  'javascript',
  'typescript',
]);

export function isFormattingSupported(lang: PlaygroundLang): boolean {
  return FORMAT_SUPPORTED_LANGS.has(lang);
}

function validateBraceLanguage(code: string): string | null {
  const stack: Array<{ ch: string; line: number }> = [];
  let line = 1;
  let i = 0;
  while (i < code.length) {
    const ch = code[i]!;
    const next = code[i + 1];

    if (ch === '\n') {
      line++;
      i++;
      continue;
    }
    if (ch === '/' && next === '/') {
      while (i < code.length && code[i] !== '\n') i++;
      continue;
    }
    if (ch === '/' && next === '*') {
      const startLine = line;
      i += 2;
      let closed = false;
      while (i < code.length) {
        if (code[i] === '\n') line++;
        if (code[i] === '*' && code[i + 1] === '/') {
          i += 2;
          closed = true;
          break;
        }
        i++;
      }
      if (!closed) return `Unclosed block comment starting on line ${startLine}.`;
      continue;
    }
    if (ch === '"' || ch === "'" || ch === '`') {
      const quote = ch;
      const startLine = line;
      i++;
      let closed = false;
      while (i < code.length) {
        if (code[i] === '\\') {
          i += 2;
          continue;
        }
        if (code[i] === '\n' && quote !== '`') {
          return `Unclosed string literal on line ${startLine}.`;
        }
        if (code[i] === '\n') line++;
        if (code[i] === quote) {
          i++;
          closed = true;
          break;
        }
        i++;
      }
      if (!closed) return `Unclosed string literal starting on line ${startLine}.`;
      continue;
    }

    if (ch === '{' || ch === '(' || ch === '[') {
      stack.push({ ch, line });
    } else if (ch === '}' || ch === ')' || ch === ']') {
      const expected = ch === '}' ? '{' : ch === ')' ? '(' : '[';
      const top = stack.pop();
      if (!top || top.ch !== expected) {
        return `Unexpected '${ch}' on line ${line}.`;
      }
    }
    i++;
  }
  if (stack.length > 0) {
    const unclosed = stack[stack.length - 1]!;
    return `Unclosed '${unclosed.ch}' from line ${unclosed.line}.`;
  }
  return null;
}

function countBracesOutsideStringsAndComments(lineText: string): { opens: number; closes: number } {
  let opens = 0;
  let closes = 0;
  let i = 0;
  while (i < lineText.length) {
    const ch = lineText[i]!;
    const next = lineText[i + 1];
    if (ch === '/' && next === '/') break;
    if (ch === '"' || ch === "'" || ch === '`') {
      const q = ch;
      i++;
      while (i < lineText.length) {
        if (lineText[i] === '\\') {
          i += 2;
          continue;
        }
        if (lineText[i] === q) {
          i++;
          break;
        }
        i++;
      }
      continue;
    }
    if (ch === '{') opens++;
    else if (ch === '}') closes++;
    i++;
  }
  return { opens, closes };
}

function expandInlineBraces(code: string, isCppFamily: boolean): string {
  // Split single-line statements like `class Solution { public: int f(int n) { return 0; } };`
  // into readable multi-line blocks while preserving strings, comments, and `{0, 1}` initializers.
  const out: string[] = [];
  let i = 0;
  while (i < code.length) {
    const ch = code[i]!;
    const next = code[i + 1];
    if (ch === '/' && next === '/') {
      while (i < code.length && code[i] !== '\n') {
        out.push(code[i]!);
        i++;
      }
      continue;
    }
    if (ch === '/' && next === '*') {
      while (i < code.length) {
        out.push(code[i]!);
        if (code[i] === '*' && code[i + 1] === '/') {
          out.push('/');
          i += 2;
          break;
        }
        i++;
      }
      continue;
    }
    if (ch === '"' || ch === "'" || ch === '`') {
      const q = ch;
      out.push(ch);
      i++;
      while (i < code.length) {
        out.push(code[i]!);
        if (code[i] === '\\' && i + 1 < code.length) {
          out.push(code[i + 1]!);
          i += 2;
          continue;
        }
        if (code[i] === q) {
          i++;
          break;
        }
        i++;
      }
      continue;
    }
    if (ch === ';' && code[i + 1] !== '\n' && code[i + 1] !== undefined) {
      // Keep `for (int i = 0; i < n; i++)` on one line
      const recent = out.slice(-40).join('');
      if (!/\bfor\s*\([^)]*$/.test(recent)) {
        out.push(';\n');
        i++;
        while (i < code.length && code[i] === ' ') i++;
        continue;
      }
    }
    if (isCppFamily && ch === ':' && code[i + 1] !== ':' && code[i + 1] !== '\n') {
      const recent = out.slice(-15).join('');
      if (/\b(public|private|protected)$/.test(recent)) {
        out.push(':\n');
        i++;
        while (i < code.length && code[i] === ' ') i++;
        continue;
      }
    }
    if (ch === '{' && code[i + 1] !== '\n') {
      // Preserve short C++ initializer lists like `return {0, 1};` or `vector<int> a = {1, 2};`
      const ahead = code.slice(i + 1, i + 40);
      const closeIdx = ahead.indexOf('}');
      if (isCppFamily && closeIdx !== -1 && !ahead.slice(0, closeIdx).includes(';') && !ahead.slice(0, closeIdx).includes('{')) {
        out.push(code.slice(i, i + closeIdx + 2));
        i += closeIdx + 2;
        continue;
      }
      if (out.length > 0 && out[out.length - 1] !== ' ' && out[out.length - 1] !== '\n') {
        out.push(' ');
      }
      out.push('{\n');
      i++;
      while (i < code.length && code[i] === ' ') i++;
      continue;
    }
    if (ch === '}') {
      if (out.length > 0 && out[out.length - 1] !== '\n') {
        out.push('\n');
      }
      out.push('}');
      if (code[i + 1] && code[i + 1] !== ';' && code[i + 1] !== '\n' && code[i + 1] !== ',' && code[i + 1] !== ')') {
        out.push('\n');
      }
      i++;
      continue;
    }
    out.push(ch);
    i++;
  }
  return out.join('');
}

function formatBraceLanguage(code: string, indentSize: number, isCppFamily: boolean): FormatResult {
  const err = validateBraceLanguage(code);
  if (err) return { ok: false, error: err };

  const expanded = expandInlineBraces(code, isCppFamily);
  const rawLines = expanded.replace(/\r\n/g, '\n').split('\n');
  const formattedLines: string[] = [];
  let indentLevel = 0;
  let prevBlank = false;

  for (const raw of rawLines) {
    const trimmed = raw.trim();
    if (!trimmed) {
      if (!prevBlank && formattedLines.length > 0) {
        formattedLines.push('');
        prevBlank = true;
      }
      continue;
    }
    prevBlank = false;

    if (isCppFamily && trimmed.startsWith('#')) {
      formattedLines.push(trimmed);
      continue;
    }

    let leadingCloses = 0;
    for (const c of trimmed) {
      if (c === '}') leadingCloses++;
      else break;
    }
    const lineIndent = Math.max(0, indentLevel - leadingCloses);
    const isAccessSpec = isCppFamily && /^(public|private|protected)\s*:/.test(trimmed);
    const effectiveIndent = isAccessSpec ? Math.max(0, lineIndent - 1) : lineIndent;

    formattedLines.push(`${' '.repeat(effectiveIndent * indentSize)}${trimmed}`);

    const { opens, closes } = countBracesOutsideStringsAndComments(trimmed);
    indentLevel = Math.max(0, indentLevel + opens - closes);
  }

  while (formattedLines.length > 0 && formattedLines[formattedLines.length - 1] === '') {
    formattedLines.pop();
  }
  return { ok: true, formatted: `${formattedLines.join('\n')}\n` };
}

function validatePythonCode(code: string): string | null {
  const stack: Array<{ ch: string; line: number }> = [];
  const lines = code.replace(/\r\n/g, '\n').split('\n');
  let inTriple: string | null = null;
  let tripleStart = 1;

  for (let ln = 0; ln < lines.length; ln++) {
    const text = lines[ln]!;
    let i = 0;
    while (i < text.length) {
      if (inTriple) {
        if (text.slice(i, i + 3) === inTriple) {
          inTriple = null;
          i += 3;
        } else {
          i++;
        }
        continue;
      }
      const ch = text[i]!;
      if (ch === '#') break;
      if (text.slice(i, i + 3) === '"""' || text.slice(i, i + 3) === "'''") {
        inTriple = text.slice(i, i + 3);
        tripleStart = ln + 1;
        i += 3;
        continue;
      }
      if (ch === '"' || ch === "'") {
        const q = ch;
        i++;
        let closed = false;
        while (i < text.length) {
          if (text[i] === '\\') {
            i += 2;
            continue;
          }
          if (text[i] === q) {
            closed = true;
            i++;
            break;
          }
          i++;
        }
        if (!closed) return `Unclosed string literal on line ${ln + 1}.`;
        continue;
      }
      if (ch === '(' || ch === '[' || ch === '{') {
        stack.push({ ch, line: ln + 1 });
      } else if (ch === ')' || ch === ']' || ch === '}') {
        const exp = ch === ')' ? '(' : ch === ']' ? '[' : '{';
        const top = stack.pop();
        if (!top || top.ch !== exp) return `Unexpected '${ch}' on line ${ln + 1}.`;
      }
      i++;
    }
  }
  if (inTriple) return `Unclosed multi-line string starting on line ${tripleStart}.`;
  if (stack.length > 0) {
    const top = stack[stack.length - 1]!;
    return `Unclosed '${top.ch}' from line ${top.line}.`;
  }
  return null;
}

function formatPythonLineBody(body: string): string {
  // Normalize comma spacing outside strings/comments
  let out = '';
  let i = 0;
  while (i < body.length) {
    const ch = body[i]!;
    if (ch === '#') {
      out += body.slice(i).trimEnd();
      break;
    }
    if (ch === '"' || ch === "'") {
      const q = ch;
      out += ch;
      i++;
      while (i < body.length) {
        out += body[i]!;
        if (body[i] === '\\' && i + 1 < body.length) {
          out += body[i + 1]!;
          i += 2;
          continue;
        }
        if (body[i] === q) {
          i++;
          break;
        }
        i++;
      }
      continue;
    }
    if (ch === ',') {
      out += ', ';
      i++;
      while (i < body.length && body[i] === ' ') i++;
      continue;
    }
    out += ch;
    i++;
  }
  return out.replace(/\s+$/, '');
}

function formatPythonCode(code: string): FormatResult {
  const err = validatePythonCode(code);
  if (err) return { ok: false, error: err };

  const lines = code.replace(/\r\n/g, '\n').split('\n');
  const nonZeroIndents = lines
    .map((l) => l.match(/^([ \t]*)\S/)?.[1]?.replace(/\t/g, '    ').length ?? 0)
    .filter((n) => n > 0);
  const minIndent = nonZeroIndents.length > 0 ? Math.min(...nonZeroIndents) : 4;
  const scale = minIndent === 2 ? 2 : 1;

  const formatted: string[] = [];
  let prevBlank = false;

  for (const raw of lines) {
    const trimmedRight = raw.replace(/\s+$/, '');
    if (!trimmedRight.trim()) {
      if (!prevBlank && formatted.length > 0) {
        formatted.push('');
        prevBlank = true;
      }
      continue;
    }
    prevBlank = false;

    const match = trimmedRight.match(/^([ \t]*)(.*)$/);
    const rawIndent = (match?.[1] ?? '').replace(/\t/g, '    ').length;
    const indentSpaces = rawIndent * scale;
    const body = formatPythonLineBody(match?.[2] ?? '');
    formatted.push(`${' '.repeat(indentSpaces)}${body}`);
  }

  while (formatted.length > 0 && formatted[formatted.length - 1] === '') {
    formatted.pop();
  }
  return { ok: true, formatted: `${formatted.join('\n')}\n` };
}

export function formatCodeForLanguage(lang: PlaygroundLang, code: string): FormatResult {
  if (!isFormattingSupported(lang)) {
    return {
      ok: false,
      error: `Code formatting is not supported for ${lang}.`,
    };
  }
  if (!code.trim()) {
    return { ok: true, formatted: '' };
  }

  switch (lang) {
    case 'cpp':
    case 'c':
    case 'java':
      return formatBraceLanguage(code, 4, lang === 'cpp' || lang === 'c');
    case 'javascript':
    case 'typescript':
      return formatBraceLanguage(code, 2, false);
    case 'python':
      return formatPythonCode(code);
    default:
      return { ok: false, error: `Code formatting is not supported for ${lang}.` };
  }
}
