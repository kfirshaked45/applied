import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { askLLM, type Message } from "./client.js";

const settings = {
  apiKey: "secret-key",
  baseUrl: "https://llm.test/v1",
  model: "test-model",
};
const messages: Message[] = [
  { role: "system", content: "Answer in one word." },
  { role: "user", content: "PRIVATE-CV-TEXT" },
];

// No real network: every test decides what the "provider" answers.
const fetchMock = vi.fn<typeof fetch>();
const logMock = vi.spyOn(console, "log");

function providerAnswers(body: unknown, status = 200) {
  fetchMock.mockResolvedValue(
    new Response(JSON.stringify(body), {
      status,
      headers: { "content-type": "application/json" },
    }),
  );
}

beforeEach(() => {
  vi.stubGlobal("fetch", fetchMock);
  logMock.mockImplementation(() => {});
  providerAnswers({
    model: "test-model",
    choices: [{ message: { role: "assistant", content: "Hello" } }],
    usage: { prompt_tokens: 12, completion_tokens: 3 },
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

describe("askLLM", () => {
  it("sends the model and messages to /chat/completions with the key", async () => {
    await askLLM(settings, messages);

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0]!;
    expect(String(url)).toBe("https://llm.test/v1/chat/completions");
    expect(init?.method).toBe("POST");
    const headers = new Headers(init?.headers);
    expect(headers.get("authorization")).toBe("Bearer secret-key");
    expect(headers.get("content-type")).toBe("application/json");
    expect(JSON.parse(String(init?.body))).toMatchObject({
      model: "test-model",
      messages,
    });
  });

  it("returns the text, the token counts and the time it took", async () => {
    const result = await askLLM(settings, messages);

    expect(result).toMatchObject({
      text: "Hello",
      model: "test-model",
      inputTokens: 12,
      outputTokens: 3,
    });
    expect(result.ms).toBeGreaterThanOrEqual(0);
  });

  it("throws an error with the status code when the provider refuses", async () => {
    providerAnswers({ error: { message: "Rate limit reached" } }, 429);

    await expect(askLLM(settings, messages)).rejects.toThrow("429");
  });

  it("logs the model and tokens, but never the key or the user's text", async () => {
    await askLLM(settings, messages);

    const logged = JSON.stringify(logMock.mock.calls);
    expect(logged).toContain("test-model");
    expect(logged).toContain("12");
    expect(logged).not.toContain("secret-key");
    expect(logged).not.toContain("PRIVATE-CV-TEXT");
  });
});
