# Step 2 spec: LLM client, profile, posting extraction

Phases 2 and 3 of AGENTS.md. Kfir writes the LLM parts; Claude writes setup and tests, then reviews.

## Intent

Turn a CV and GitHub READMEs into a skill list where every skill has evidence, and turn a pasted posting into structured fields.

## Provider decision (checked 28 Dec 2026)

**Groq free plan, model `openai/gpt-oss-120b`.** It can be changed through env vars, with no code change.

- **Limits:** 10 requests/min, 100 requests/day, 8,000 tokens/min and 200,000 tokens/day per model. This is far below the 1,000/day in the 25 Dec review, and Llama 3.3 70B is gone. The docs page is unclear about which plan the numbers belong to, so check them on the account's limits page.
- **Privacy:** the services agreement says inputs and outputs are not used for training unless the customer allows it. Logs can be kept up to 30 days for errors or abuse, so turn on Zero Data Retention in Data Controls before using a real CV.
- **Structured output:** strict JSON schema works on this model, but guarantees the shape, not that the values are true. It can't be combined with streaming, which affects the live "fields stream in" idea in Phase 3.
- **What 100/day means:** save results, never repeat a call for unchanged text, and put many items in one call.
- **Not chosen:** OpenRouter free (50/day), Cerebras (trial credit that expires after 30 days), Gemini free (trains on the data).

Sources: [rate limits](https://console.groq.com/docs/rate-limits), [services agreement](https://console.groq.com/docs/legal/services-agreement), [your data](https://console.groq.com/docs/your-data), [structured outputs](https://console.groq.com/docs/structured-outputs), [changelog](https://console.groq.com/docs/changelog).

## Tasks, in order

1. **`askLLM`**: one real call, with a log line. Done when `client.test.ts` passes and `npm run llm:try` prints an answer.
2. **Profile and Evidence data model**: Kfir proposes, Claude critiques, then it goes in `API_CONTRACT.md`.
3. **CV to text to chunks**.
4. **Skill extraction**: prompt, zod schema, one retry, and every skill must cite a real chunk.
5. **Embeddings**: provider still to be chosen.
6. **GitHub READMEs** as a second evidence source, then the Profile screen.
7. **Posting extraction** (Phase 3), tested on 5 real postings, at least 2 in Hebrew.

## Task 1 rules

- `POST {baseUrl}/chat/completions`, OpenAI format, using plain `fetch`.
- Return the text, model, token counts and time in ms.
- If the provider answers with an error status, throw an error that includes the status code.
- Log one line per call with model, tokens and time. **Never log the key or the message text**, because it will contain CVs.
- Retries come later, in task 4.

## Task 3 rules

`splitCv(text)` in `server/src/services/splitCv.ts`, no AI.

- Every line is one numbered piece, starting at 1. Blank lines are skipped.
- A bullet that wraps onto the next line stays one piece, until a blank line or a new bullet. This was Kfir's idea: look for bullet marks.
- Not by sentence: CV lines often have no full stop, and "B.Sc." and "Node.js" contain dots.
- Known limit: a heading right after a bullet, with no blank line, is joined to that bullet.

## Task 4 rules

`extractSkills(settings, pieces, existingNames)` in `server/src/services/extractSkills.ts`. Prompt in `server/src/llm/prompts/extract-skills.md`.

- The AI gets the numbered pieces and the user's existing skill names. It answers with JSON only: `{ "skills": [{ "name": "React", "pieceIds": [3, 7] }] }`.
- Names are short and common ("React", not "ReactJS"). If the skill is already on the user's list, reuse that name.
- We believe what the user says. The piece numbers only catch skills the AI invents.
- **Shape:** check the answer with zod. If it isn't JSON or has the wrong shape, ask once more, then throw.
- **Piece check, in code:** remove piece numbers that don't exist. A skill with none left is dropped, without a retry.
- An error from the provider (such as 429) is not retried, because that would spend another call.
- Known limit: a real piece number can still be the wrong piece. The check doesn't catch that.
- Saving the skills to the database is not part of this task.
