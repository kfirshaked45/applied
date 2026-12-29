import { beforeEach, describe, expect, it, vi } from "vitest";
import { askLLM } from "../llm/client.js";
import { buildMessages, extractSkills } from "./extractSkills.js";

// No real AI: every test decides what it answers.
vi.mock("../llm/client.js", () => ({ askLLM: vi.fn() }));
const ask = vi.mocked(askLLM);

const settings = { apiKey: "k", baseUrl: "https://llm.test/v1", model: "m" };
const pieces = [
  { id: 1, text: "Built the board in ReactJS" },
  { id: 2, text: "Saved recipes in MongoDB" },
];
const react = { name: "React", pieceIds: [1] };
const mongo = { name: "MongoDB", pieceIds: [2] };

const reply = (text: string) => ({
  text,
  model: "m",
  inputTokens: 1,
  outputTokens: 1,
  ms: 1,
});
const aiAnswers = (body: unknown) =>
  ask.mockResolvedValueOnce(reply(JSON.stringify(body)));
const run = () => extractSkills(settings, pieces, ["React"]);

beforeEach(() => {
  ask.mockReset();
});

describe("buildMessages", () => {
  it("sends the numbered pieces and the existing skills", () => {
    const user = buildMessages(pieces, ["React"])[1].content;
    expect(user).toContain("1: Built the board in ReactJS");
    expect(user).toContain("Existing skills: React");
  });
});

describe("extractSkills: shape", () => {
  it("returns the skills from a good answer, using one call", async () => {
    aiAnswers({ skills: [react, mongo] });
    expect(await run()).toEqual([react, mongo]);
    expect(ask).toHaveBeenCalledTimes(1);
  });

  it("accepts a CV with no skills", async () => {
    aiAnswers({ skills: [] });
    expect(await run()).toEqual([]);
  });
});

describe("extractSkills: piece check", () => {
  it("drops a skill whose piece does not exist", async () => {
    aiAnswers({ skills: [react, { name: "Kubernetes", pieceIds: [99] }] });
    expect(await run()).toEqual([react]);
  });

  it("drops a skill that cites no piece", async () => {
    aiAnswers({ skills: [react, { name: "Kubernetes", pieceIds: [] }] });
    expect(await run()).toEqual([react]);
  });

  it("keeps a skill with one real piece and removes the fake one", async () => {
    aiAnswers({ skills: [{ name: "React", pieceIds: [1, 99] }] });
    expect(await run()).toEqual([react]);
  });
});

describe("extractSkills: one retry", () => {
  it("asks again when the answer is not JSON", async () => {
    ask.mockResolvedValueOnce(reply("Sure! Here are the skills:"));
    aiAnswers({ skills: [react] });
    expect(await run()).toEqual([react]);
    expect(ask).toHaveBeenCalledTimes(2);
  });

  it("asks again when the JSON has the wrong shape", async () => {
    aiAnswers({ skills: ["React"] });
    aiAnswers({ skills: [react] });
    expect(await run()).toEqual([react]);
    expect(ask).toHaveBeenCalledTimes(2);
  });

  it("gives up after two bad answers", async () => {
    ask.mockResolvedValue(reply("nope"));
    await expect(run()).rejects.toThrow();
    expect(ask).toHaveBeenCalledTimes(2);
  });

  it("does not retry when the provider itself fails", async () => {
    ask.mockRejectedValue(new Error("LLM REQUEST FAILED: 429"));
    await expect(run()).rejects.toThrow("429");
    expect(ask).toHaveBeenCalledTimes(1);
  });
});
