import type { Request, Response } from "express";
import type { ApiKey } from "../shared/types.ts";

export function handleUsage(_req: Request, res: Response) {
  const apiKey = res.locals.apiKey as ApiKey;

  const remainingTokens = Math.max(0, apiKey.token_limit - apiKey.tokens_used);

  res.json({
    user: apiKey.name,
    tokensUsed: apiKey.tokens_used,
    tokenLimit: apiKey.token_limit,
    remainingTokens,
    totalCost: apiKey.total_cost,
  });

}