import type { LlmSettings } from "./settings.ts";

export type Message = {
  role: "system" | "user" | "assistant";
  content: string;
};

export type LlmResult = {
  text: string;
  model: string;
  inputTokens: number;
  outputTokens: number;
  ms: number;
};

/**
 * The only function in the app that talks to the LLM provider.
 * Spec: docs/specs/step2-llm.md, task 1. Tests: client.test.ts.
 */
export async function askLLM(
  _settings: LlmSettings,
  _messages: Message[],
): Promise<LlmResult> {
  const start = Date.now();
  const res = await fetch(`${_settings.baseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${_settings.apiKey}`,
    },
    body: JSON.stringify({
      model: _settings.model,
      messages: _messages,
    }),
  });
  if (!res.ok) throw new Error(`LLM REQUEST FAILED: ${res.status}`);
  const data = await res.json();
  console.log(
    "LLM call",
    data.model,
    data.usage.prompt_tokens,
    data.usage.completion_tokens,
  );
  return {
    text: data.choices[0].message.content,
    model: data.model,
    inputTokens: data.usage.prompt_tokens, // what you sent
    outputTokens: data.usage.completion_tokens, // what it wrote
    ms: Date.now() - start, // how long it took
  };
}
