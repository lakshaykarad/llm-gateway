import "dotenv/config";
import crypto from "node:crypto";
import { ppg } from "./db.ts";

const USERS = [
  { name: "Standard User", tokenLimit: 10000 },
  { name: "Low Budget User", tokenLimit: 50 },
  { name: "High Volume User", tokenLimit: 50000 },
];

async function seed() {
  await ppg.sql.exec`
    CREATE TABLE IF NOT EXISTS api_keys (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      key_hash TEXT UNIQUE NOT NULL,
      token_limit INTEGER NOT NULL DEFAULT 10000,
      tokens_used INTEGER NOT NULL DEFAULT 0,
      total_cost DOUBLE PRECISION NOT NULL DEFAULT 0
    )
  `;

  await ppg.sql.exec`
    CREATE TABLE IF NOT EXISTS usage_logs (
      id SERIAL PRIMARY KEY,
      api_key_id INTEGER NOT NULL REFERENCES api_keys(id) ON DELETE CASCADE,
      provider TEXT NOT NULL,
      model TEXT NOT NULL,
      input_tokens INTEGER NOT NULL DEFAULT 0,
      output_tokens INTEGER NOT NULL DEFAULT 0,
      cost DOUBLE PRECISION NOT NULL DEFAULT 0,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  await ppg.sql.exec`
    TRUNCATE TABLE usage_logs, api_keys RESTART IDENTITY CASCADE
  `;

  for (const user of USERS) {
    const rawKey = `gw_${crypto.randomBytes(16).toString("hex")}`;
    const keyHash = crypto.createHash("sha256").update(rawKey).digest("hex");

    await ppg.sql.exec`
      INSERT INTO api_keys (name, key_hash, token_limit)
      VALUES (${user.name}, ${keyHash}, ${user.tokenLimit})
    `;

    console.log(`${user.name} (${user.tokenLimit} tokens): ${rawKey}`);
  }

  process.exit(0);
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});