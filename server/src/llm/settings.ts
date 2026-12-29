import { z } from "zod";

// Kept apart from config.ts on purpose: the site must still start
// (login, jobs list) when no LLM key is set.
const LlmEnvSchema = z.object({
  LLM_API_KEY: z.string().min(1),
  LLM_BASE_URL: z.url().default("https://api.groq.com/openai/v1"),
  LLM_MODEL: z.string().min(1).default("openai/gpt-oss-120b"),
});

export type LlmSettings = { apiKey: string; baseUrl: string; model: string };

export function loadLlmSettings(
  env: NodeJS.ProcessEnv = process.env,
): LlmSettings {
  const parsed = LlmEnvSchema.safeParse(env);
  if (!parsed.success) {
    const names = parsed.error.issues.map((i) => i.path.join("."));
    throw new Error(`Missing or bad LLM settings: ${names.join(", ")}`);
  }
  return {
    apiKey: parsed.data.LLM_API_KEY,
    baseUrl: parsed.data.LLM_BASE_URL,
    model: parsed.data.LLM_MODEL,
  };
}
