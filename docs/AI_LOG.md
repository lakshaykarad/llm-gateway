# AI Usage Log

### 1. AI Tools Used & For What
- **Tool:** Gemini (Neon), ChatGPT 
- **Used for:** Scaffolding initial Express/TypeScript boilerplate, explaining concepts I wanted to understand clearly (`defaultClientConfig`, Bearer token flows, SHA-256 hashing, OpenAI-compatible endpoints), and drafting documentation.

---

### 2. Where AI Was Wrong, Misleading, or Hallucinated (and How I Caught It)

1. **Loose Row Handling (`rows[0]`) → Explicit Type & `undefined` Guard**
   - *AI Mistake:* Treated `rows[0]` directly as a valid key record without handling `undefined` when a key hash did not match or typing the generic row output.
   - *How I Fixed It:* Typed the result explicitly as `ApiKey | undefined` and added an immediate `if (!apiKey)` guard returning `401 Invalid API key`.

2. **Duplicate Database Queries → Shared State via `res.locals.apiKey`**
   - *AI Mistake:* Queried `api_keys` separately in `auth.ts` and again in `budget.ts`, `chat.ts`, and `usage.ts`.
   - *How I Fixed It:* Selected all 6 required columns once in `auth.ts` and passed the object forward through `res.locals.apiKey`, cutting extra database calls on every request.

3. **Wrong Middleware Placement & `429` Budget Blocking**
   - *AI Mistake:* Applying budget checks globally blocked over-budget users from checking `GET /usage`, and numeric columns needed explicit `Number()` casting for reliable comparisons.
   - *How I Fixed It:* Applied `checkBudget` strictly to `POST /chat` (stopping exhausted requests with `429` before they hit any LLM API) while keeping `GET /usage` open (`200 OK`).

4. **AI Hallucination — Outdated Model & Pricing Assumptions**
   - *AI Mistake:* Suggested an outdated Gemini model (`gemini-2.5-flash`) that failed on my project and priced requests by provider name (`if (provider === 'gemini')`), which breaks as soon as you swap models.
   - *How I Caught & Fixed It:* Caught the failure while testing in Postman, switched to `gemini-3.5-flash-lite`, logged real caught errors in `chat.ts` instead of swallowing them, and flagged model-level pricing as the right long-term pattern.

---

### 3. Where I Overrode the AI's Suggestions (and Why)

1. **Rejected Single-File Code Dump:** AI initially put routes, SQL queries, auth, and LLM `fetch` calls into one file. I rejected that and split it into a clean layered structure (`db/`, `middleware/`, `controllers/`, `services/`, `shared/`) so each file has one clear job.
2. **Rejected Over-Engineering (Heavy Code We Don't Need):** AI suggested complex abstractions (like a full ORM setup and an overbuilt HTML dashboard with client-side scripts) for a backend service with only 2 tables. I kept it simple: direct parameterized SQL via `@prisma/ppg`, one shared `fetch` call for both providers, and a plain dark-mode `GET /` page just to show Postman instructions.

---

### 4. How I Stayed in Control of Code I Didn't Type by Hand
- **Dry-ran critical logic line by line** before keeping it (Bearer extraction with `slice(7).trim()`, SHA-256 hashing, `rows[0]` lookup, `checkBudget`, and token cost math).
- **Verified secret isolation:** Confirmed real `GEMINI_API_KEY` and `GROQ_API_KEY` live only in `.env` and `services/llm.ts`, and are never exposed in responses, DB tables, or Git.
- **Tested every failure mode in Postman:** Invalid key (`401`), valid chat (`200`), forced Gemini-to-Groq fallback, exhausted Low Budget user (`429` without calling the LLM), and `GET /usage` (`200` showing updated cost and remaining tokens).

---

### 5. Something I Learned From Scratch This Weekend 
- **OpenAI-Compatible Endpoints:** How different LLM providers (Gemini and Groq) expose the same `/chat/completions` JSON format, letting one `fetch` function talk to both without extra SDKs.