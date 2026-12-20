import type { AppEnv } from '../config/env';

export interface ChatTurn {
  role: 'user' | 'assistant';
  content: string;
}

export interface TutorGenerateRequest {
  systemPrompt: string;
  history: ChatTurn[];
  userMessage: string;
  maxOutputTokens?: number;
}

export class AiProviderNotConfiguredError extends Error {
  public readonly code = 'AI_PROVIDER_NOT_CONFIGURED';
  constructor(message: string) {
    super(message);
    this.name = 'AiProviderNotConfiguredError';
  }
}

export interface AiTutorProvider {
  readonly name: string;
  isConfigured(): boolean;
  streamResponse(
    req: TutorGenerateRequest,
    onChunk: (text: string) => void,
    signal?: AbortSignal
  ): Promise<void>;
}

function isRealKey(key: string | undefined, placeholder: string): boolean {
  if (!key) return false;
  const t = key.trim();
  return t.length > 0 && t !== placeholder;
}

export class GeminiOpenAiTutorProvider implements AiTutorProvider {
  public readonly name: string;
  private readonly provider: 'gemini' | 'openai';
  private readonly geminiKey?: string;
  private readonly openaiKey?: string;

  constructor(env: Pick<AppEnv, 'AI_PROVIDER' | 'GEMINI_API_KEY' | 'OPENAI_API_KEY'>) {
    this.provider = env.AI_PROVIDER;
    this.name = env.AI_PROVIDER;
    this.geminiKey = env.GEMINI_API_KEY;
    this.openaiKey = env.OPENAI_API_KEY;
  }

  public isConfigured(): boolean {
    if (this.provider === 'gemini') {
      return isRealKey(this.geminiKey, 'your-gemini-api-key');
    }
    return isRealKey(this.openaiKey, 'your-openai-api-key');
  }

  public async streamResponse(
    req: TutorGenerateRequest,
    onChunk: (text: string) => void,
    signal?: AbortSignal
  ): Promise<void> {
    if (!this.isConfigured()) {
      throw new AiProviderNotConfiguredError(
        `AI provider (${this.provider}) is not configured. Set ${
          this.provider === 'gemini' ? 'GEMINI_API_KEY' : 'OPENAI_API_KEY'
        } in your server .env file.`
      );
    }

    if (this.provider === 'gemini') {
      await this.streamGemini(req, onChunk, signal);
    } else {
      await this.streamOpenAI(req, onChunk, signal);
    }
  }

  private async streamGemini(
    req: TutorGenerateRequest,
    onChunk: (text: string) => void,
    signal?: AbortSignal
  ) {
    const contents = [
      ...req.history.map((m) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }],
      })),
      { role: 'user', parts: [{ text: req.userMessage }] },
    ];

    const configuredModel = process.env.GEMINI_MODEL?.trim();
    const models = [
      ...(configuredModel ? [configuredModel] : []),
      'gemini-2.5-flash-lite',
      'gemini-3-flash-preview',
      'gemini-2.5-flash',
      'gemini-flash-latest',
    ];
    let res: Response | null = null;
    let lastErr = '';

    for (const model of models) {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:streamGenerateContent?alt=sse&key=${encodeURIComponent(
        this.geminiKey!
      )}`;

      const candidateRes = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal,
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: req.systemPrompt }] },
          contents,
          generationConfig: {
            maxOutputTokens: req.maxOutputTokens ?? 1800,
            temperature: 0.4,
          },
        }),
      });

      if (candidateRes.ok && candidateRes.body) {
        res = candidateRes;
        break;
      }

      const errText = await candidateRes.text().catch(() => '');
      lastErr = `Gemini API error (${candidateRes.status}): ${errText.slice(0, 240)}`;
      if (candidateRes.status !== 404 && candidateRes.status !== 503) {
        throw new Error(lastErr);
      }
    }

    if (!res || !res.body) {
      throw new Error(lastErr || 'Gemini API failed.');
    }

    await readSseLines(res.body, (dataStr) => {
      try {
        const parsed = JSON.parse(dataStr) as {
          candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
        };
        const text = parsed.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text) onChunk(text);
      } catch {
        // Ignore non-JSON heartbeat lines
      }
    });
  }

  private async streamOpenAI(
    req: TutorGenerateRequest,
    onChunk: (text: string) => void,
    signal?: AbortSignal
  ) {
    const messages = [
      { role: 'system', content: req.systemPrompt },
      ...req.history.map((m) => ({ role: m.role, content: m.content })),
      { role: 'user', content: req.userMessage },
    ];

    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.openaiKey!}`,
      },
      signal,
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        stream: true,
        max_tokens: req.maxOutputTokens ?? 1024,
        temperature: 0.4,
        messages,
      }),
    });

    if (!res.ok || !res.body) {
      const errText = await res.text().catch(() => '');
      throw new Error(`OpenAI API error (${res.status}): ${errText.slice(0, 240)}`);
    }

    await readSseLines(res.body, (dataStr) => {
      if (dataStr === '[DONE]') return;
      try {
        const parsed = JSON.parse(dataStr) as {
          choices?: Array<{ delta?: { content?: string } }>;
        };
        const text = parsed.choices?.[0]?.delta?.content;
        if (text) onChunk(text);
      } catch {
        // Ignore malformed SSE chunks
      }
    });
  }
}

async function readSseLines(
  body: ReadableStream<Uint8Array>,
  onData: (data: string) => void
) {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() ?? '';
    for (const line of lines) {
      const trimmed = line.trim();
      if (trimmed.startsWith('data:')) {
        onData(trimmed.slice(5).trim());
      }
    }
  }
}
