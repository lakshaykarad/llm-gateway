# Decisions

## What I built
I built a small LLM API gateway using Node.js, Express, TypeScript, and PostgreSQL (`@prisma/ppg`). Users do not get my real Gemini or Groq keys—they get gateway keys (`gw_...`) stored safely in Postgres. Every chat request checks the user's token limit first, calls Gemini (or Groq if Gemini fails), saves the token count and cost to the database, and returns the reply.

## Request flow
`User -> Express -> auth.ts -> budget.ts -> chat.ts -> llm.ts (Gemini / Groq) -> Postgres -> Response`

1. User sends `POST /chat` with `Authorization: Bearer gw_...` and a JSON message.
2. `auth.ts` hashes the key with SHA-256 and checks `api_keys`. If no match, it returns `401`. If matched, it saves the user info in `res.locals.apiKey`.
3. `budget.ts` checks if `tokens_used >= token_limit`. If over the limit, it returns `429` and stops right there—it never calls Gemini or Groq.
4. `chat.ts` calls `llm.ts`, which tries Gemini first and falls back to Groq if Gemini fails.
5. `chat.ts` calculates the cost, saves the log in `usage_logs`, updates the totals in `api_keys`, and sends back the reply.

## Key decisions

**1. Node.js, Express, and TypeScript (instead of Python)**
I picked Node and Express because this server mostly waits on database queries and LLM API calls, which Node handles smoothly. I used TypeScript for type safety so missing fields or `undefined` database rows get caught before the code runs. Tradeoff: fewer built-in Python AI tools if I ever needed them here.

**2. Postgres with raw SQL (instead of NoSQL or a full ORM)**
I picked Postgres over NoSQL because tracking token limits and spend needs reliable data (ACID: numbers don't get half-saved or lost, and foreign keys keep `usage_logs` linked to `api_keys`). Since there are only 2 tables, I used raw SQL with `@prisma/ppg` instead of setting up Prisma ORM. Tradeoff: raw SQL gets harder to manage if the app grows to 20 tables later.

**3. Separate folders (instead of one big file)**
At first, all routes, SQL queries, auth checks, and fetch calls were in one file. I split them into `db/`, `middleware/`, `controllers/`, `services/`, and `shared/` so each file has one job. Tradeoff: more files to open, but much easier to debug and update.

**4. One LLM helper + `res.locals.apiKey`**
Both Gemini and Groq accept the same `/chat/completions` format, so I used one plain `fetch` function in `services/llm.ts` instead of installing two separate SDKs. I also grabbed all 6 user columns once in `auth.ts` and passed them through `res.locals.apiKey` so `budget.ts`, `chat.ts`, and `usage.ts` do not query Postgres twice. Tradeoff: skips special features that only one provider supports.

**5. API keys using `crypto.randomBytes` + SHA-256**
Keys are made with `crypto.randomBytes(16).toString('hex')` and a `gw_` prefix. That gives 128 bits of real randomness (nobody can guess it), and hex keeps it safe for HTTP headers. I save only the SHA-256 hash in Postgres so if the database leaks, nobody gets working keys. Tradeoff: once a key is created, you cannot read the raw key from the database again.

## Why check the token limit at the gateway instead of trusting the user?
If you trust the user's app to check the token limit, anyone can skip that check or send requests straight from Postman. Also, a simple bug on the user's side could keep sending requests non-stop and burn through your real Gemini/Groq bill. Since the real provider keys live on the gateway, checking the token limit right before calling the LLM is the only place you can actually stop the request (`429`) before money is spent.

## What happens if 2 requests hit at the exact same time?
I did not add locking for this. If a user has 10 tokens left and sends 2 requests at the same millisecond, both pass `budget.ts`, both call the LLM, and the user goes slightly over their limit. I kept it simple for the weekend build. To fix it later, I would reserve tokens in Postgres before calling the LLM, then adjust the count once the real token usage comes back.

## Fallback policy and no streaming
I return the full reply at once instead of streaming word-by-word, because the LLM gives the exact input and output token counts together at the end—which makes cost logging and fallback simple.
For fallback: try Gemini (`gemini-3.5-flash-lite`) first. If it errors out, log the error and try Groq (`openai/gpt-oss-20b`) once. If both fail, return `502` with a clear error message.

## What I skipped on purpose
- **Streaming replies:** Skipped to keep token counting and fallback bug-free.
- **Fancy UI:** Not needed for this assignment—I only added a simple black-and-white `GET /` page showing how to test the endpoints in Postman.
- **Automated tests:** Tested every case myself in Postman (`401`, `200`, fallback, `429`, `GET /usage`) so I could focus on shipping a working service.
- **Caching:** Not needed for a minimal gateway.

## Decision I am least sure about: saving usage before replying
Right now, `chat.ts` waits (`await`) for Postgres to save the usage log and update `api_keys` before returning the answer to the user.
- **Good side:** Usage data never gets lost, and `GET /usage` shows the updated numbers right away.
- **Bad side:** The user waits a bit longer for their reply, and if Postgres fails after the LLM answers, the user gets an error even though tokens were already spent.

## Where it breaks & what I would fix with 1 more week
- **Fast parallel requests:** Lock/reserve tokens in Postgres so 2 requests at once cannot go over the limit.
- **Pricing by model name:** Right now `cost.ts` checks `if (provider === 'gemini')`, which breaks if I change models later. I would map prices by the exact model name instead.
- **Tests:** Add basic automated tests for auth (`401`), budget blocking (`429`), and fallback.