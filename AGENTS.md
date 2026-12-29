# AGENTS.md — Applied (AI Job Application Tracker)

> Name: **Applied**. Solo project for the LLM course (HIT), by Kfir Shaked.
> This file tells any AI coding agent working in this repo what we are building, how, and in what order.
> Read it fully before doing anything. Re-read the **Progress** section at the start of every session.

---

## 0. How we work (read this first)

**Kfir writes the code. The agent is a coach, not a code generator.**

- **Goal:** Kfir finishes able to build an LLM-backed backend alone. Learning beats speed.
- **Split (decided 2026-12-21). Don't re-teach what he already built in Sombrello (a Kanban board with React/Redux):**
  | Part                                                                                     | Who writes it                                                                                              |
  | ---------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
  | Board, drag and drop, forms, styling, boilerplate/setup                                  | **Claude writes, Kfir reviews.** No teaching. Just a short "what and why".                                 |
  | Data model, API design, state structure                                                  | **Kfir proposes, Claude critiques.**                                                                       |
  | LLM calls, prompts, embeddings/RAG, matching, verification (checking for invented facts) | **Kfir writes, Claude gives hints.** This is the core learning, and what AI Engineer interviews ask about. |
  | The teaching loop below applies to the last row, and lightly to the middle one.          |
- **Teaching loop for each task:**
  1. Explain the concept in **5 lines or fewer** (what it is and why we need it).
  2. Give the task plus 1–2 hints, **not the solution**.
  3. Kfir writes it. The agent reviews it: point at the bug, ask a guiding question, and only show the fix if he is stuck after 2 tries.
  4. Finish with a 1–2 question check ("why httpOnly and not localStorage?").
- **Message style:** short. One idea per message, bullets, and **bold** for the one thing he must not miss. No walls of text. If something is important, ask him to confirm it.
- **Push back:** if he skips a step, skips tests or copies without understanding, call it out kindly and briefly.
- **Starting level (checked against Sombrello, 2023, a 3-person team project):** strong in React and Redux (he wrote most of its frontend). The backend was boilerplate he barely touched: plain JS, the raw `mongodb` driver and `cryptr` tokens. New to him: TypeScript on the server, Mongoose, real JWT, zod, tests, CI, and everything LLM. Teaching hook: Sombrello's login had the `bcrypt.compare` check commented out, so any password worked. Use it to teach auth.
- **Commits:** Sombrello has messages like "asas". Hold him to the §7 commit style.
- **One step per chat:** each plan step runs in a fresh chat to save tokens. At the start of a chat, read §8 Progress and the latest `docs/ai-log/` file to know where we are. At the end, update both.
- **Backend and frontend in separate chats:** inside a step, once the API contract (models + routes + request/response shapes) is written in `docs/`, run backend work and frontend work in two separate chats. Each one reads only the contract plus its own folder. Don't split before the contract exists, or the two sides will drift apart.

## 0.5 Course rules (ASE-26, Mikael Gorsky, lessons 1–4)

**How the course is graded. Read this before every step.**

- He grades **how well you direct the agent**, not the app. **Only what he can open in the public repo counts.**
- The grade is three equal parts: class engagement, the group project, and this project. Schedule and documentation count, not just the build.

**Core idea:** equip the agent before it acts, then verify what it returns. Never "ask and hope".

- **Equip (5 parts):** right problem · right context · right limits · right spec · right tools and permissions.
- **Verify:** tests · type checks · reading it yourself · a gate (nothing merges unchecked).

**Every piece of work is one turn with 7 parts, and each part leaves a trace in the repo:**
Intent → Spec (checkable decisions) → Context → Plan (read it before execution) → Execution → Verification (against the spec) → **Audit trail**. The audit trail is what separates engineering from craft.

**Project framing (Module 6). These are required deliverables, kept in `docs/PROJECT_PLAN.md`:**

1. Problem statement: the situation to change, not the solution. Several solutions should fit it.
2. Stakeholder list: users, maintainer, approver, and anyone affected (e.g. employers whose postings we parse).
3. Definition of done: checkable, so two people can't disagree on whether it's met.
4. Out-of-scope list: only things someone might reasonably expect.
   Plus a **reverse interview**: the agent questions Kfir one question at a time, then lists its questions and **the assumptions it had to make**.

**Mental models of the agent (Module 3):**

- It knows only its context window, so give the right context and no more.
- It acts only through tools, so limit the blast radius and gate anything irreversible.
- Its plans are just likely text, so judge a plan by its content, not its tone.
- It fails in 4 ways, each with a remedy: hallucination → verify against a source · misalignment → spec · ambiguity collapse → make it ask · sycophancy → ask it to criticise.
- Its abilities are jagged, so calibrate trust by what you observe.

**Web app (Module 7):** secrets and logic live on the backend, never in the browser. Log every model call with its model, tokens, cost and time; `client.ts` already does this. The course toolbox (Supabase, Netlify, OpenRouter) is a recommendation, and equivalents are fine. **OpenRouter is a good fit for our LLM adapter.**

**What this means for Applied:** each step's chat must leave intent, spec, plan, verification and a log in `docs/`. The ai-log is the audit trail, so keep it honest and specific.

---

## 1. What we are building

A web app that helps CS students and junior developers manage job applications and prepare for each one, using an LLM that knows the user's **real** background.

**The problem:** applying for many jobs means tailoring a CV, judging fit, and preparing for interviews, over and over. Generic AI tools don't know the candidate, and they invent skills the candidate doesn't have.

**Who it is for:** CS students and junior developers applying for tech roles (Israel-first: postings can be Hebrew or English).

**The core idea:** every AI output is **grounded** in the user's own CV and GitHub projects. If the app can't point to evidence, it doesn't claim it.

---

## 2. The end product — look and feel

**Style:** calm, dark-first, focused, similar to Linear. One accent color (green), lots of space, monospace for small labels, and no clutter. AI work is visible: show streaming and progress, never a frozen spinner. Every AI claim has a small **source chip** that shows where it came from.

### Screens

1. **Onboarding — "Who are you?"**
   - Upload CV (PDF) and enter a GitHub username (public repos, no OAuth in MVP).
   - The app reads them and builds the **Profile**: skill chips (React, Node, Python…), each with evidence ("Sombrello — README", "CV — Experience").
   - The user can confirm, edit, add or remove skills. The Profile is the single source of truth for everything later.

2. **Jobs list (home, tab "Jobs")**, decided by Kfir on 2026-12-26
   - One row per job: role, company, status, **match score** (Step 3), "3d since last change". Filter chips: **To send** (default) · Applied · Interviewing · Offer · Closed · All.
   - Tick rows, then act on all of them: **Prepare CVs** (Step 3), Mark as applied, Delete.
   - Top bar: tabs, search, **+ Add job**.
   - **Board (tab "Track")**: the same jobs as kanban columns **Saved → Applied → Interviewing → Offer → Closed** with drag and drop, for following a job after you apply. Cards later get the match ring and the top missing skills.

3. **Add job (modal)**
   - A large paste box for the posting text (Hebrew or English; text uses `dir="auto"`).
   - On submit, extracted fields **stream in** live: title, company, seniority, must-haves, nice-to-haves, stack, and red flags.
   - The user can fix any field, then save. The card appears on the board in "Saved".

4. **Job detail (side drawer or page) with tabs**
   - **Overview:** each requirement shows ✓ met, ~ partial or ✗ missing. Clicking a ✓ shows the evidence from the Profile.
   - **Fit:** score breakdown (must-haves met x/y, nice-to-haves x/y, seniority fit), plus a gap list with one concrete suggestion per gap ("add a Dockerfile to Sombrello").
   - **Tailored CV:** 4–6 bullets written for this job. Each has source chips. You can regenerate, copy one, or copy all. Bullets that failed verification are never shown.
   - **Notes & timeline:** status changes, dates and free notes.
   - **Prep** (stretch): a mock interview chat based on the posting and the user's projects, with feedback at the end.

5. **Insights** (stretch)
   - The skills most requested across saved postings, your biggest recurring gaps, and response rate by status.

### Feel rules

- Never block the UI on the LLM: show optimistic cards and stream results.
- Errors are human: "Couldn't read this posting, try pasting just the description."
- Every AI-generated number is explainable (no magic scores).

---

## 3. Tech stack

| Layer      | Choice                                                                                           |
| ---------- | ------------------------------------------------------------------------------------------------ |
| Frontend   | React + Vite + TypeScript, Tailwind, `@dnd-kit` for drag and drop, React Query                   |
| Backend    | Node.js + Express + TypeScript                                                                   |
| DB         | MongoDB Atlas (Mongoose) + **Atlas Vector Search** for embeddings (check free-tier index limits) |
| LLM        | Behind one adapter: `server/src/llm/client.ts`. Provider and model come from env vars            |
| Validation | `zod` for every LLM output and every API input                                                   |
| PDF        | `pdf-parse` (server side)                                                                        |
| Auth       | Email + password, JWT in an httpOnly cookie                                                      |
| Tests      | Vitest (server + client)                                                                         |
| Deploy     | Render (server + static client), Atlas for DB                                                    |

### Repo layout

```
/client            React app
/server
  /src/routes      Express routes
  /src/models      Mongoose models
  /src/llm         client.ts, prompts/*.md, schemas.ts
  /src/services    profile, extraction, matching, tailoring, verification
/eval              dataset/, run-eval.ts, reports/
/docs
  /ai-log          one file per working session (see §7)
  ARCHITECTURE.md
AGENTS.md
README.md
.env.example
```

---

## 4. Data model (MVP)

- **User**: email, passwordHash, createdAt
- **Skill** (replaced Profile on 2026-12-29): one skill on the user's list, with the lines it came from. Fields in `docs/API_CONTRACT.md`
- **Evidence** (planned, revisit at the embeddings task): userId, source `cv | github`, sourceRef (file/repo/section), text (chunk), embedding[]
- **Job**: userId, status, rawText, language, extracted `{ title, company, seniority, mustHave[], niceToHave[], stack[], redFlags[] }`, match `{ score, breakdown, requirements[] { text, status: met|partial|missing, evidenceIds[] }, gaps[] { skill, suggestion } }`, bullets[] `{ text, evidenceIds[], verified }`, notes, timeline[], createdAt, updatedAt

---

## 5. LLM pipeline (the heart of the course project)

1. **Profile ingestion**: CV text and GitHub READMEs → chunk → embed → store as Evidence. LLM extracts a skill list, and **each skill must reference at least one evidence chunk**.
2. **Posting extraction**: raw posting → structured JSON (zod schema `JobExtraction`). Works for Hebrew and English. Retry once if validation fails, then surface the error.
3. **Matching** (hybrid, explainable):
   - For each requirement: vector search finds the top-k Evidence chunks, then the LLM judges `met | partial | missing` and cites evidence ids.
   - **Score is computed in code, not by the LLM:** `score = 0.7 * mustHaveMet + 0.2 * niceToHaveMet + 0.1 * seniorityFit`, where partial counts as half. Keep the formula in one place.
4. **Tailored bullets**: the generator gets the job and the relevant evidence only, and returns bullets with evidence ids.
5. **Verification**: a second, separate LLM call checks each bullet against its cited evidence text. Unsupported bullets are dropped and logged. This is the anti-hallucination guarantee.

Rules:

- Prompts live in `server/src/llm/prompts/*.md`, not inline in code.
- Every LLM call goes through `client.ts` (it handles logging, timing, token usage and retries).
- Cache embeddings; never re-embed unchanged text.

---

## 6. Roadmap — work in this order

Each phase ends with a **Done when** check. **Stop after each phase**, summarize what changed, and wait for Kfir to confirm before starting the next one.

### Phase 0 — Setup

- Monorepo, TypeScript, oxlint + Prettier (oxlint replaced ESLint: Vite template default), `.env.example`, Vitest, basic CI (lint + test).
- "Hello world" deployed on Render with an Atlas connection.
- **Done when:** `npm run dev` runs client + server locally, CI is green, and the deployed URL responds.

### Phase 1 — Auth + Board (no AI yet)

- Register, login and logout. Job CRUD with manual fields. Kanban with drag and drop that persists status.
- **Done when:** a user can create jobs by hand, move them between columns, refresh, and see everything saved.

### Phase 2 — Profile ingestion

- CV upload → text → chunks → embeddings. GitHub username → public repos → READMEs → chunks → embeddings.
- LLM skill extraction with evidence. Profile screen to view, edit and confirm skills.
- **Done when:** uploading Kfir's real CV and GitHub produces a sensible skill list where every skill has clickable evidence.

### Phase 3 — Posting extraction

- Add-job modal, streaming extraction, zod-validated, editable before saving. Hebrew and English.
- **Done when:** 5 real postings (at least 2 in Hebrew) extract correctly with no manual fixes on must-haves.

### Phase 4 — Matching + gaps

- Per-requirement judging with evidence, the code-computed score, the match ring on cards, and the Fit tab with gaps and suggestions.
- **Done when:** scores look reasonable on the 5 postings, and every ✓ links to real evidence.

### Phase 5 — Tailored bullets + verification

- Generator → verifier pipeline, with source chips in the UI and copy buttons.
- **Done when:** no bullet appears without verified evidence, and a deliberately fake requirement (e.g. "10 years Kubernetes") produces no invented claim.

### Phase 6 — Evaluation

- `/eval/dataset`: about 20 real postings with hand-labeled must-haves.
- `run-eval.ts` measures extraction precision/recall on must-haves, the ungrounded-bullet rate before and after verification, and average latency and cost per job.
- Write the results to `/eval/reports/` as a markdown table.
- **Done when:** the report exists and is linked from the README.

### Phase 7 — Polish + submit

- Empty states, loading states, error messages, a mobile-friendly board, and a seed demo account.
- README: problem, users, screenshots, architecture diagram, how to run, eval results, and the AI usage summary.
- **Done when:** a stranger can open the deployed link, log into the demo, and understand the app in 2 minutes.

### Phase 8 — Stretch (only if time allows)

- Mock interview chat (Prep tab), Insights page, and importing a posting from a URL.

---

## 7. Rules for the agent

- **One phase at a time.** Don't build ahead. Don't add libraries that aren't listed without asking.
- **Small, reviewable changes.** Explain _what_ and _why_ in plain words after each change.
- **Commits:** conventional style (`feat:`, `fix:`, `chore:`, `docs:`), one logical change per commit.
- **Session log (required for the course):** at the end of every session, append `docs/ai-log/YYYY-MM-DD.md` with what was asked, what was built, key decisions, and problems hit. Kfir also exports the raw chat logs himself, because the lecturer wants to see the AI conversations.
- **Progress:** update the checklist below whenever a task is done.
- **Secrets:** never commit `.env`, API keys or real CVs. Test fixtures use a fake CV.
- **Privacy:** CV and evidence data belong to the user. Deleting the account deletes all their data.
- **Free-tier privacy:** real CV text goes only to LLM/embedding providers that don't train on free-tier data. Gemini's free tier and NVIDIA's free endpoints do train on it, so use them with the fake test CV only.
- **No invented facts:** this applies to the code too. If you're unsure about an API or library behavior, say so and check the docs.
- **Tests:** every service in `server/src/services` gets unit tests. LLM calls are mocked in unit tests.
- When something in this file is wrong or outdated, propose an edit to AGENTS.md rather than silently ignoring it.

---

## 8. Progress

**Deadline:** Mon 18 Jan 2027. **Target:** submit by Thu 14 Jan (buffer for exams).

| Step | Dates        | Phases                 | You learn                                                            |
| ---- | ------------ | ---------------------- | -------------------------------------------------------------------- |
| 1    | Dec 21–27    | Framing (§0.5) + 0 + 1 | Express, MongoDB/Mongoose, JWT auth, deploy                          |
| 2    | Dec 28–Jan 3 | 2 + 3                  | LLM API calls, prompts, zod structured output, streaming, embeddings |
| 3    | Jan 4–10     | 4 + 5                  | Vector search (RAG), LLM-as-judge, generator → verifier              |
| 4    | Jan 11–14    | 6 + 7                  | Evals, polish, README, submit                                        |

Phase 8 (stretch) only if step 4 ends early.

- [x] Phase 0 — Setup
- [x] Phase 1 — Auth + Board
- [ ] Phase 2 — Profile ingestion
- [ ] Phase 3 — Posting extraction
- [ ] Phase 4 — Matching + gaps
- [ ] Phase 5 — Tailored bullets + verification
- [ ] Phase 6 — Evaluation
- [ ] Phase 7 — Polish + submit
- [ ] Phase 8 — Stretch

**Current phase:** 2, started 2026-12-28. Step 1 is merged (PR #2) and live at https://applied-dp68.onrender.com.

- Spec and task order for Step 2: `docs/specs/step2-llm.md`. Tasks 1 (`askLLM`, PR #3) and 2 (`Skill` model, PR #4) are merged. Task 3 is half done: `splitCv` (CV text to numbered pieces, PR #6) is merged, reading text out of a PDF is not built yet. Next is task 4 (skill extraction), which Kfir writes.
- Step 1 review questions were answered on 26 Dec. Don't ask them again.
- Local tests need a MongoDB binary: `MONGOMS_SYSTEM_BINARY=/path/to/mongod` if fastdl.mongodb.org is blocked (cloud sandbox). CI downloads it normally.
  **Notes / open decisions:**
- LLM provider and model: Groq free plan, `openai/gpt-oss-120b` (2026-12-28). 10 requests/min and 100/day per model, so cache results and batch items. Details in the Step 2 spec.
- Embedding model: _TBD in Step 2._ Candidates: Atlas Automated Embedding (Voyage, 200M free tokens one-time) or Gemini embedding free tier (trains on data, so no real CVs). Atlas M0 allows max 3 search/vector indexes.
- Job input: paste text (A3 card pending: paste now + URL import later recommended).
- App name: **Applied** (decided 2026-12-21)
