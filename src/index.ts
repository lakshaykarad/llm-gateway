import "dotenv/config";
import express from "express";
import router from "./routes/router.ts";
import app from "../src/index.ts";

const app = express();

app.use(express.json());
app.use(router);

const PORT = process.env.PORT || 3000;

if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`LLM Gateway running on http://localhost:${PORT}`);
  });
}

export default app;