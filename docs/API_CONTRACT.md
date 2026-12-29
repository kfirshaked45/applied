# API contract — Step 1 (auth + board)

> The agreement between server and client. Backend and frontend chats both read this file and nothing else from each other.
> **[K]** = Kfir's decision · **[C]** = Claude's choice, open for review. Challenge any [C].

## Data model

### User

| Field                 | Type                      | Notes                                                         |
| --------------------- | ------------------------- | ------------------------------------------------------------- |
| email                 | string, unique, lowercase | [K]                                                           |
| passwordHash          | string                    | bcrypt hash, never the password, never sent to the client [K] |
| createdAt / updatedAt | date                      | set by Mongoose [C]                                           |

### Job (one card on the board)

| Field                 | Type                                                  | Notes                                                              |
| --------------------- | ----------------------------------------------------- | ------------------------------------------------------------------ |
| userId                | ObjectId → User                                       | **owner.** Every query filters by it [C, from review Q1]           |
| title                 | string, required                                      | the role, e.g. "Junior Backend Developer" [K, renamed from `Name`] |
| company               | string, required                                      | [K]                                                                |
| status                | `saved \| applied \| interviewing \| offer \| closed` | which column [K idea, C names. "Denied" lives in `closed`]         |
| position              | integer ≥ 0                                           | order inside the column, 0 = top [C]                               |
| rawText               | string, optional                                      | the pasted posting [K, renamed from `Description`]                 |
| url                   | string, optional                                      | link to the posting [C]                                            |
| listedAt              | date, optional                                        | when the company posted it, if known [K]                           |
| notes                 | string, optional                                      | free notes [C]                                                     |
| createdAt / updatedAt | date                                                  | `updatedAt` drives "3d since last action" [C]                      |

AI fields (`extracted`, `match`, `bullets`) come in Step 2+, see AGENTS.md §4.

### Skill (one skill on the user's list, added in Step 2)

| Field                 | Type                                           | Notes                                                                   |
| --------------------- | ---------------------------------------------- | ----------------------------------------------------------------------- |
| userId                | ObjectId → User                                | owner                                                                   |
| name                  | string, required                               | short common name, e.g. "React" [K]                                     |
| key                   | string, required                               | `skillKey(name)`: lowercase, no spaces, dots or dashes. Unique per user |
| sources               | list of `{ kind: cv \| github \| note, text }` | the line it came from. Only guards against skills the AI invents [K]    |
| hidden                | boolean, default false                         | a deleted skill is hidden, not erased                                   |
| createdAt / updatedAt | date                                           | set by Mongoose                                                         |

- One list per user, filled automatically from CVs, GitHub, projects and notes. We believe what the user says. [K]
- Open: when a hidden skill may come back. Suggested: the same line keeps it hidden, a new line brings it back. [C, not confirmed]
- No skill routes yet.

## Rules

- **Auth** = JWT in an **httpOnly cookie** named `token`, valid 7 days, `sameSite=lax`, `secure` in production. [C]
- Client and API are served from **one origin** (Express serves the built client in production, Vite proxies in dev), so the cookie needs no CORS setup. [C]
- Another user's job answers **404, not 403**, so nobody can probe which ids exist. [C]
- Every request body is validated with **zod**. Bad input → `400`. [K, AGENTS.md]
- Error shape, always: `{ "error": { "code": "VALIDATION" | "UNAUTHORIZED" | "NOT_FOUND" | "CONFLICT" | "INTERNAL", "message": "human text" } }` [C]
- Passwords: min 8 chars. Login failure always says "Email or password is wrong" (never which one). [C]

## Routes

### Auth

| Method + path             | Body                  | Success                 | Errors               |
| ------------------------- | --------------------- | ----------------------- | -------------------- |
| `POST /api/auth/register` | `{ email, password }` | `201 { user }` + cookie | 400, 409 email taken |
| `POST /api/auth/login`    | `{ email, password }` | `200 { user }` + cookie | 400, 401             |
| `POST /api/auth/logout`   | none                  | `204`, cookie cleared   | none                 |
| `GET /api/auth/me`        | none                  | `200 { user }`          | 401                  |

`user` = `{ id, email, createdAt }`.

### Jobs (all need the cookie, else 401)

| Method + path              | Body                                                             | Success                                                             |
| -------------------------- | ---------------------------------------------------------------- | ------------------------------------------------------------------- |
| `GET /api/jobs`            | none                                                             | `200 { jobs: Job[] }`, sorted by status then position               |
| `POST /api/jobs`           | `{ title, company, status?, rawText?, url?, listedAt?, notes? }` | `201 { job }`, added at the **top** of its column (default `saved`) |
| `PATCH /api/jobs/:id`      | any of `{ title, company, rawText, url, listedAt, notes }`       | `200 { job }`                                                       |
| `PATCH /api/jobs/:id/move` | `{ status, position }`                                           | `200 { jobs: Job[] }`, the full updated list                        |
| `DELETE /api/jobs/:id`     | none                                                             | `204`                                                               |

`Job` in responses = the fields above plus `id` (no `userId`, no `_id`).

**Why a separate `/move` route?** [C] Moving one card changes the `position` of its neighbours too, in both columns. The server re-numbers both columns 0..n and returns the whole list, so the client never has to guess the result.
