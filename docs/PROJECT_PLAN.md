# Applied — Project Plan (framing)

> Course deliverable (ASE-26, Module 6): problem statement, stakeholders, definition of done, out of scope.
> Built from a reverse interview on 2026-12-22 (agent asked, Kfir answered). Questions and agent assumptions are at the bottom.

## 1. Problem statement

Students and junior developers looking for their first tech job apply on autopilot: they send the **same generic CV** to many postings, rarely read what each job actually asks for, and **almost never hear back**. They don't know which of their real experience matters for a given job, or what they are missing.

We want each application to be **deliberate**: the candidate understands the job quickly, sends a CV that puts their _relevant, real_ experience first, and knows what to learn next.

(Several solutions could fit this: a checklist, a coach, a spreadsheet, a tool. Applied is one of them.)

## 2. Stakeholders

| Who                                 | Role                       | What they care about                                                                                            |
| ----------------------------------- | -------------------------- | --------------------------------------------------------------------------------------------------------------- |
| CS students, junior devs            | Users                      | Less time per application, better response rate, knowing their gaps                                             |
| Recruiters / hiring managers        | Affected (read the output) | CV claims are **true**. An invented skill misleads them, which is why every bullet is verified against evidence |
| Companies whose postings are pasted | Affected                   | Their posting text is stored and summarized; we don't scrape or republish it                                    |
| Course lecturer                     | Approver                   | Process is visible in the repo: spec, plan, verification, audit trail                                           |
| Kfir                                | Maintainer / developer     | Finish by 14 Jan 2027, learn LLM backend work, $0 running cost                                                  |

## 3. Definition of done

Each item is pass/fail on the **deployed** site, using a fresh account.

1. **Account + jobs:** a stranger can register, log in, add a job by hand, see it in the **Jobs list** under "To send", tick several jobs and mark them applied, then open the **Track** tab and drag a job between columns (Saved → Applied → Interviewing → Offer → Closed), refresh, and see it where they left it.
2. **Profile:** uploading a CV (PDF) + GitHub username + optional free-text notes produces a skill list where **every skill links to at least one source** (CV section, repo README, or note).
3. **Job summary:** pasting a posting shows title, a one-line company description (from the posting only), a ≤3-line summary, and the must-have skills. On **5 real postings (≥1 in Hebrew)**, every must-have a human marked is present.
4. **Tailored CV:** for a saved job, Applied produces 4–6 CV bullets in English. **Every bullet shows its source**, and a fake requirement (e.g. "10 years Kubernetes") produces **no** bullet claiming it. Bullets can be copied and the CV downloaded as PDF.
5. **Gaps:** the job shows each missing must-have with **one concrete next step** (e.g. "build a small agent project").
6. **Evidence of process:** the repo has this plan, per-step specs, an eval report, and `docs/ai-log/` entries for every working session.

## 4. Out of scope

Things someone might reasonably expect, which Applied will **not** do:

- **Auto-applying to jobs** (the name suggests it; it's not the concept)
- **Cover letters** (need employer context; messy)
- **Emailing the CV** from the app (stretch goal only; MVP = copy + PDF download)
- **Scraping** LinkedIn or job boards (user pastes the posting)
- **Looking up companies online** (company info comes from the posting only)
- **Mobile app** (responsive web only)
- **Non-English output** (UI and generated CVs/summaries are English; Hebrew is input only)
- **Paid LLMs** (free models only, revisit if quality fails)

## 5. Reverse interview log

| #   | Agent question                                                      | Kfir's answer (short)                                                                                                                                        |
| --- | ------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1   | Last time you applied, what took the most time / was most annoying? | Finding jobs, never hearing back, autopilot sending the same CV without really reading the job                                                               |
| 2   | Who uses it, and who else is affected?                              | Students, junior devs; maybe companies/recruiters but unsure how. Agent pointed out recruiters and companies are _affected_, not users                       |
| 3   | 3 checkable things a stranger can do on demo day?                   | Tailored CV that shows him "in a good light"; quick job summary without the fluff, incl. what the company does; list of missing skills + what to learn/build |
| 3b  | What does "send" and "good light" mean?                             | Base CV + extracted info + user's own notes → job-specific CV emphasizing relevant experience. Wanted both copy and email. Company info from posting only    |
| 4   | What might people expect that it won't do?                          | Auto-apply (name suggests it). Agreed: cover letters out too                                                                                                 |
| 5   | LLM budget?                                                         | $0, free models for now. Site and outputs in English (Israeli tech CVs are English)                                                                          |
| 6   | Will pasted postings be in Hebrew?                                  | Mostly English, but Hebrew must be supported; test it                                                                                                        |

### Assumptions the agent made (reviewed with Kfir on 2026-12-24: all confirmed except A3, pending)

- **A1** "Good light" = reorder and emphasize _real_ experience; never add a skill without evidence.
- **A2** Email sending is a stretch goal, not MVP (agent pushed back; Kfir didn't object).
- **A3** Scraping and a mobile app are out of scope (proposed by agent, not objected to).
- **A4** One user = one private board; no sharing, no teams, no admin.
- **A5** The demo grader uses a seeded demo account plus self-registration.
- **A6** Free models are good enough for extraction in Hebrew. **Risk:** test in Phase 3; if it fails, revisit budget.
- **A7** Embeddings can also be done for free (provider TBD). **Risk:** check before Phase 2.
- **A8** "Match score" stays as defined in AGENTS.md §5 (computed in code), even though Kfir didn't list a score in done-criteria.
