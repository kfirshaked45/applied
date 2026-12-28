import type { LlmSettings } from "./settings.js";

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
  // TODO(Kfir): task 1
  throw new Error("askLLM is not written yet");
}
