import { readFileSync } from "node:fs";
import type { Message } from "../llm/client.js";
import type { LlmSettings } from "../llm/settings.js";
import type { Piece } from "./splitCv.js";

export type ExtractedSkill = {
  name: string;
  pieceIds: number[]; // the CV pieces it came from
};

const PROMPT = new URL("../llm/prompts/extract-skills.md", import.meta.url);

/** The prompt file is the system message; the user's data is the user message. */
export function buildMessages(
  pieces: Piece[],
  existingNames: string[],
): Message[] {
  const cv = pieces.map((p) => `${p.id}: ${p.text}`).join("\n");
  const known = existingNames.join(", ") || "(none)";
  return [
    { role: "system", content: readFileSync(PROMPT, "utf8") },
    { role: "user", content: `Existing skills: ${known}\n\nCV pieces:\n${cv}` },
  ];
}

/**
 * Asks the AI which skills the CV shows.
 * Spec: docs/specs/step2-llm.md, task 4. Tests: extractSkills.test.ts.
 */
export async function extractSkills(
  _settings: LlmSettings,
  _pieces: Piece[],
  _existingNames: string[],
): Promise<ExtractedSkill[]> {
  throw new Error("extractSkills is not written yet");
}
