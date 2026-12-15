import { Router } from "express";
import { auth } from "../middleware/auth.ts";
import { handleChat } from "../controllers/chat.ts";
import { handleHome } from "../controllers/home.ts";
import { handleUsage } from "../controllers/usage.ts";
import { checkBudget } from "../middleware/budget.ts";

const router = Router();

router.get("/health", (_req, res) => {
  res.json({ ok: true });
});
router.get("/", handleHome)

router.post("/chat", auth, checkBudget, handleChat);
router.get("/usage", auth, handleUsage);

export default router;