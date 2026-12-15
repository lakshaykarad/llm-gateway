import type { Request, Response } from "express";
import { ppg } from "../db/db.ts";
import {
  callGemini,
  callGroq,
  GEMINI_MODEL,
  GROQ_MODEL,
} from "../services/llm.ts";
import { calculateCost } from "../utils/cost.ts";
import type { ApiKey, LLMResult } from "../shared/types.ts";

export async function handleChat(req: Request, res: Response) {
  const { message } = req.body;

  if (!message || typeof message !== "string") {
    res.status(400).json({ error: "Please send a message string" });
    return;
  }

  const apiKey = res.locals.apiKey as ApiKey;

  let provider: "gemini" | "groq" = "gemini";
  let model = GEMINI_MODEL;
  let result: LLMResult;

  try {
    result = await callGemini(message);
  } catch {
    console.log("Gemini failed, switching to Groq fallback...");
    provider = "groq";
    model = GROQ_MODEL;

    try {
      result = await callGroq(message);
    } catch {
      res.status(502).json({ error: "Both Gemini and Groq failed" });
      return;
    }
  }

  const totalTokens = result.inputTokens + result.outputTokens;
  const cost = calculateCost(provider, result.inputTokens, result.outputTokens);

  await ppg.sql.exec`
    INSERT INTO usage_logs (api_key_id, provider, model, input_tokens, output_tokens, cost)
    VALUES (${apiKey.id}, ${provider}, ${model}, ${result.inputTokens}, ${result.outputTokens}, ${cost})
  `;

  await ppg.sql.exec`
    UPDATE api_keys
    SET tokens_used = tokens_used + ${totalTokens},
        total_cost = total_cost + ${cost}
    WHERE id = ${apiKey.id}
  `;

  res.json({
    reply: result.reply,
    provider,
    model,
    usage: {
      inputTokens: result.inputTokens,
      outputTokens: result.outputTokens,
      totalTokens,
      cost,
    },
  });
}