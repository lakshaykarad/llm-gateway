import type { Request, Response } from "express";

export function handleHome(_req: Request, res: Response) {
  res.type("html").send(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>LLM API Gateway</title>
  <style>
    body {
      background: #000;
      color: #fff;
      font-family: system-ui, sans-serif;
      max-width: 650px;
      margin: 60px auto;
      padding: 0 20px;
      line-height: 1.6;
    }
    h1 { margin-bottom: 8px; }
    p { color: #ccc; }
    .box {
      border: 1px solid #333;
      border-radius: 8px;
      padding: 16px 20px;
      margin: 20px 0;
    }
    ul { padding-left: 20px; }
    li { margin: 10px 0; }
    code {
      background: #1a1a1a;
      color: #fff;
      padding: 2px 6px;
      border-radius: 4px;
      border: 1px solid #333;
    }
  </style>
</head>
<body>
  <h1>LLM API Gateway is running</h1>
  <p>This is a backend API service. Open <strong>Postman</strong> to test the endpoints below.</p>

  <div class="box">
    <ul>
      <li><code>GET /health</code> — Check if the server is online</li>
      <li><code>POST /chat</code> — Bearer Token + JSON body: <code>{"message": "Hello"}</code></li>
      <li><code>GET /usage</code> — Bearer Token to view token usage and cost</li>
    </ul>
  </div>

  <p>Use the test Bearer keys provided in the submission folder.</p>
</body>
</html>`);
}