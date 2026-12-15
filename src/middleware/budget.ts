import type { NextFunction, Request, Response } from "express";
import type { ApiKey } from "../shared/types.ts";

export function checkBudget(_req: Request, res: Response, next: NextFunction) {
  const apiKey = res.locals.apiKey as ApiKey;

  if (apiKey.tokens_used >= apiKey.token_limit) {
    res.status(429).json({
      error: "Token expired",
      tokensUsed: apiKey.tokens_used,
      tokenLimit: apiKey.token_limit,
    });
    return;
  }

  next();
}