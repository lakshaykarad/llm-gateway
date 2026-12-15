# LLM API Gateway

A simple backend API gateway built with Node.js, Express, TypeScript, and PostgreSQL (`@prisma/ppg`). It uses gateway-issued Bearer keys (`gw_...`), enforces per-key token limits (`429` when exceeded), routes chat requests to Gemini with automatic Groq fallback, and logs usage and cost to Postgres.

## Docs

- [Architecture & Decisions](./docs/DECISIONS.md)
- [AI Usage Log](./docs/AI_LOG.md)

## Setup & Run Locally

1. Install packages:

```bash
npm install
```

2. Create a `.env` file using `.env.example`:

```env
DATABASE_URL="your_prisma_postgres_url"
GEMINI_API_KEY="your_gemini_api_key"
GROQ_API_KEY="your_groq_api_key"
```

3. Seed the database (creates tables and prints 3 fresh test keys):

```bash
npx tsx src/db/seed.ts
```

4. Start the server:

```bash
npx tsx src/index.ts
```

## Endpoints

| Method | Path | Auth | What it does |
| :--- | :--- | :--- | :--- |
| `GET` | `/` | None | Simple status page with Postman instructions |
| `GET` | `/health` | None | Health check (`{ "ok": true }`) |
| `POST` | `/chat` | Bearer Token | Sends `{ "message": "..." }` to Gemini (falls back to Groq on error) |
| `GET` | `/usage` | Bearer Token | Shows `tokensUsed`, `tokenLimit`, `remainingTokens`, and `totalCost` |

## Example Request (curl)

```bash
curl -X POST http://localhost:3000/chat \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <your_gw_key>" \
  -d '{"message": "Say hello in one sentence."}'
```

*(Replace `http://localhost:3000` with your deployed URL once live.)*

## Test API Keys

- **Standard User (10,000 tokens):** `<paste_key_here>`
- **Low Budget User (50 tokens):** `<paste_key_here>`
- **High Volume User (50,000 tokens):** `<paste_key_here>`